'use strict';

const form = document.querySelector('#presence-form');

if (form) {
    const video = document.querySelector('#camera-preview');
    const preview = document.querySelector('#photo-preview');
    const placeholder = document.querySelector('#media-placeholder');
    const cameraStage = document.querySelector('.camera-stage');
    const openCamera = document.querySelector('#open-camera');
    const takePhoto = document.querySelector('#take-photo');
    const nativeCamera = document.querySelector('#native-camera');
    const cameraFile = document.querySelector('#camera-file');
    const afterPhoto = document.querySelector('#after-photo');
    const participantStep = document.querySelector('#participant-step');
    const participantEntry = document.querySelector('#participant-entry');
    const savedName = document.querySelector('#saved-name');
    const changeName = document.querySelector('#change-name');
    const getLocation = document.querySelector('#get-location');
    const photoStatus = document.querySelector('#photo-status');
    const locationStatus = document.querySelector('#location-status');
    const send = document.querySelector('#send-presence');
    const { latitude, longitude, name, event: presenceType } = form.elements;
    const autoCamera = form.dataset.autoCamera === '1';
    const locationLifetime = 5 * 60 * 1000;
    let stream = null;
    let cameraRequest = 0;
    let openingCamera = false;
    let autoPending = autoCamera;
    let photo = null;
    let photoUrl = null;
    let locationTaken = 0;
    let locationReady = false;
    let locating = false;

    function updateSend() {
        send.disabled = !photo || !locationReady || !presenceType.value || name.value.trim().length < 2;
    }

    function stopCamera() {
        cameraRequest += 1;
        stream?.getTracks().forEach(track => track.stop());
        stream = null;
        video.srcObject = null;
        video.hidden = true;
        takePhoto.hidden = true;
        openCamera.hidden = false;
        preview.hidden = !photo;
        placeholder.hidden = Boolean(photo);
        cameraStage.classList.toggle('has-photo', Boolean(photo));
    }

    function clearPhoto() {
        photo = null;
        if (photoUrl) URL.revokeObjectURL(photoUrl);
        photoUrl = null;
        preview.removeAttribute('src');
        preview.hidden = true;
        cameraStage.classList.remove('has-photo');
        afterPhoto.hidden = true;
        updateSend();
    }

    function saveFrame(source, width, height, aspect = width / height) {
        let cropWidth = Math.min(width, height * aspect);
        let cropHeight = Math.min(height, width / aspect);
        if (Math.min(cropWidth, cropHeight) < 240) {
            cropWidth = width;
            cropHeight = height;
        }
        const scale = Math.min(1, 1280 / Math.max(cropWidth, cropHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(cropWidth * scale);
        canvas.height = Math.round(cropHeight * scale);
        const context = canvas.getContext('2d', { alpha: false });
        context.drawImage(source, (width - cropWidth) / 2, (height - cropHeight) / 2, cropWidth, cropHeight,
            0, 0, canvas.width, canvas.height);
        return new Promise((resolve, reject) => {
            canvas.toBlob(blob => {
                if (blob) resolve(blob);
                else reject(new Error('JPEG'));
            }, 'image/jpeg', 0.88);
        });
    }

    function showPhoto(blob) {
        clearPhoto();
        photo = blob;
        photoUrl = URL.createObjectURL(blob);
        preview.src = photoUrl;
        preview.hidden = false;
        cameraStage.classList.add('has-photo');
        placeholder.hidden = true;
        afterPhoto.hidden = false;
        participantStep.hidden = !presenceType.value;
        photoStatus.textContent = '';
        openCamera.textContent = 'Ambil ulang foto';
        if (!locationReady || Date.now() - locationTaken >= locationLifetime) {
            requestLocation();
        }
        updateSend();
        afterPhoto.scrollIntoView({ block: 'nearest' });
    }

    async function startCamera() {
        if (openingCamera || stream || document.hidden) return;
        autoPending = false;
        openingCamera = true;
        const request = ++cameraRequest;
        openCamera.disabled = true;
        nativeCamera.hidden = true;
        photoStatus.textContent = 'Membuka kamera…';
        try {
            if (!navigator.mediaDevices?.getUserMedia) throw new Error('Kamera');
            const nextStream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: { ideal: 'user' }, width: { ideal: 1280 } },
                audio: false,
            });
            if (request !== cameraRequest || document.hidden) {
                nextStream.getTracks().forEach(track => track.stop());
                return;
            }
            stream = nextStream;
            video.srcObject = stream;
            cameraStage.classList.remove('has-photo');
            video.hidden = false;
            preview.hidden = true;
            placeholder.hidden = true;
            await video.play();
            if (request !== cameraRequest) return;
            clearPhoto();
            takePhoto.hidden = false;
            openCamera.hidden = true;
            photoStatus.textContent = '';
        } catch {
            if (request === cameraRequest) {
                stopCamera();
                nativeCamera.hidden = false;
                photoStatus.textContent = window.isSecureContext
                    ? 'Izinkan kamera di browser atau pilih Kamera HP.'
                    : 'Buka situs melalui HTTPS agar kamera dan GPS bisa digunakan.';
            }
        } finally {
            openingCamera = false;
            openCamera.disabled = false;
        }
    }

    openCamera.addEventListener('click', startCamera);

    takePhoto.addEventListener('click', async () => {
        if (!stream || !video.videoWidth) return;
        takePhoto.disabled = true;
        try {
            const blob = await saveFrame(video, video.videoWidth, video.videoHeight, video.clientWidth / video.clientHeight);
            stopCamera();
            showPhoto(blob);
        } catch {
            photoStatus.textContent = 'Foto belum bisa diproses. Coba ambil ulang.';
        } finally {
            takePhoto.disabled = false;
        }
    });

    cameraFile.addEventListener('change', async () => {
        const file = cameraFile.files[0];
        if (!file) return;
        stopCamera();
        const fileUrl = URL.createObjectURL(file);
        try {
            const image = new Image();
            image.src = fileUrl;
            await image.decode();
            showPhoto(await saveFrame(image, image.naturalWidth, image.naturalHeight));
        } catch {
            photoStatus.textContent = 'Foto dari kamera HP belum bisa dibaca. Coba ambil ulang.';
        } finally {
            URL.revokeObjectURL(fileUrl);
            cameraFile.value = '';
        }
    });

    form.addEventListener('change', event => {
        if (event.target.name !== 'event') return;
        participantStep.hidden = false;
        updateSend();
    });
    name.addEventListener('input', updateSend);
    changeName?.addEventListener('click', () => {
        savedName.hidden = true;
        participantEntry.hidden = false;
        name.focus();
        name.select();
    });

    function finishLocation() {
        locating = false;
        getLocation.hidden = locationReady;
        updateSend();
    }

    async function usePosition(position) {
        const lat = position.coords.latitude.toFixed(6);
        const lng = position.coords.longitude.toFixed(6);
        const acquiredAt = Date.now();
        locationStatus.textContent = 'Mencari alamat jalan…';
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 10000);
        try {
            const response = await fetch('/lokasi', {
                method: 'POST',
                body: new URLSearchParams({ csrf: form.elements.csrf.value, latitude: lat, longitude: lng }),
                signal: controller.signal,
            });
            if (response.redirected) throw new Error('Lokasi');
            const address = await response.json();
            if (address.error) {
                locationStatus.textContent = address.error;
                return;
            }
            if (!response.ok) throw new Error('Lokasi');
            if (!address.name) {
                locationStatus.textContent = 'Nama jalan belum ditemukan. Coba ambil ulang GPS.';
                return;
            }
            latitude.value = lat;
            longitude.value = lng;
            locationReady = true;
            locationTaken = acquiredAt;
            locationStatus.textContent = address.name;
        } catch {
            locationStatus.textContent = 'Alamat belum bisa diambil. Coba lagi.';
        } finally {
            window.clearTimeout(timeout);
            finishLocation();
        }
    }

    function requestLocation() {
        if (locating) return;
        if (!window.isSecureContext || !navigator.geolocation) {
            locationStatus.textContent = 'GPS memerlukan situs HTTPS dan izin lokasi.';
            return;
        }
        latitude.value = '';
        longitude.value = '';
        locationReady = false;
        locating = true;
        getLocation.hidden = true;
        locationStatus.textContent = 'Mencari GPS…';
        updateSend();
        navigator.geolocation.getCurrentPosition(usePosition, error => {
            locationStatus.textContent = error.code === 1
                ? 'Izinkan lokasi di browser, lalu coba lagi.'
                : 'GPS belum ditemukan. Aktifkan lokasi perangkat, lalu coba lagi.';
            finishLocation();
        }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
    }

    getLocation.addEventListener('click', requestLocation);
    form.addEventListener('submit', event => {
        if (send.disabled) {
            event.preventDefault();
            return;
        }
        if (Date.now() - locationTaken >= locationLifetime) {
            event.preventDefault();
            requestLocation();
            return;
        }
        send.disabled = true;
        send.textContent = 'Menyimpan…';
    });
    form.addEventListener('formdata', event => {
        if (photo) event.formData.set('photo', photo, 'presensi.jpg');
    });

    window.addEventListener('pagehide', stopCamera);
    document.addEventListener('visibilitychange', () => {
        if (document.hidden && (openingCamera || stream)) stopCamera();
        if (!document.hidden && autoPending) startCamera();
    });
    window.addEventListener('pageshow', event => {
        if (event.persisted && autoCamera && !photo) startCamera();
    });
    if (autoCamera) startCamera();
}
