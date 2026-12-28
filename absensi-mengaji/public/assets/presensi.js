'use strict';

const form = document.querySelector('#presence-form');

if (form) {
    const video = document.querySelector('#camera-preview');
    const preview = document.querySelector('#photo-preview');
    const placeholder = document.querySelector('#media-placeholder');
    const openCamera = document.querySelector('#open-camera');
    const takePhoto = document.querySelector('#take-photo');
    const nativeCamera = document.querySelector('#native-camera');
    const cameraFile = document.querySelector('#camera-file');
    const getLocation = document.querySelector('#get-location');
    const photoStatus = document.querySelector('#photo-status');
    const locationStatus = document.querySelector('#location-status');
    const send = document.querySelector('#send-presence');
    const latitude = form.elements.latitude;
    const longitude = form.elements.longitude;
    const locationName = form.elements.location;
    let stream = null;
    let photo = null;
    let photoUrl = null;
    let locationTaken = 0;
    let suggestedLocation = '';
    const locationLifetime = 5 * 60 * 1000;

    function updateSend() {
        send.disabled = !photo || !latitude.value || !longitude.value || locationName.value.trim().length < 2;
    }

    function stopCamera() {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            stream = null;
        }
        video.srcObject = null;
        video.hidden = true;
        takePhoto.hidden = true;
    }

    function clearPhoto() {
        photo = null;
        if (photoUrl) URL.revokeObjectURL(photoUrl);
        photoUrl = null;
        preview.removeAttribute('src');
        preview.hidden = true;
        placeholder.hidden = false;
        openCamera.textContent = 'Buka kamera';
        updateSend();
    }

    function saveFrame(source, width, height) {
        const scale = Math.min(1, 1280 / Math.max(width, height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        const context = canvas.getContext('2d', { alpha: false });
        context.drawImage(source, 0, 0, canvas.width, canvas.height);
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
        placeholder.hidden = true;
        photoStatus.textContent = 'Foto siap dikirim.';
        openCamera.textContent = 'Ambil ulang foto';
        updateSend();
    }

    openCamera.addEventListener('click', async () => {
        clearPhoto();
        openCamera.disabled = true;
        photoStatus.textContent = 'Membuka kamera…';
        try {
            if (!navigator.mediaDevices?.getUserMedia) throw new Error('Kamera');
            stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: { ideal: 'user' }, width: { ideal: 1280 } },
                audio: false,
            });
            video.srcObject = stream;
            video.hidden = false;
            placeholder.hidden = true;
            await video.play();
            takePhoto.hidden = false;
            photoStatus.textContent = '';
        } catch {
            stopCamera();
            placeholder.hidden = false;
            nativeCamera.hidden = false;
            openCamera.disabled = false;
            photoStatus.textContent = 'Kamera tidak terbuka. Periksa izin kamera atau gunakan kamera perangkat.';
        }
    });

    takePhoto.addEventListener('click', async () => {
        if (!video.videoWidth) return;
        takePhoto.disabled = true;
        try {
            showPhoto(await saveFrame(video, video.videoWidth, video.videoHeight));
        } catch {
            clearPhoto();
            photoStatus.textContent = 'Foto tidak bisa diproses. Coba lagi.';
        } finally {
            stopCamera();
            takePhoto.disabled = false;
            openCamera.disabled = false;
        }
    });

    cameraFile.addEventListener('change', async () => {
        const file = cameraFile.files[0];
        if (!file) return;
        stopCamera();
        clearPhoto();
        let image;
        try {
            image = await createImageBitmap(file);
            showPhoto(await saveFrame(image, image.width, image.height));
        } catch {
            photoStatus.textContent = 'Foto perangkat tidak bisa dibaca. Coba ambil ulang.';
        } finally {
            image?.close();
            cameraFile.value = '';
            openCamera.disabled = false;
        }
    });

    async function usePosition(position) {
        latitude.value = position.coords.latitude.toFixed(6);
        longitude.value = position.coords.longitude.toFixed(6);
        locationTaken = Date.now();
        const accuracy = `GPS siap · akurasi sekitar ${Math.round(position.coords.accuracy)} m.`;
        let address = null;
        if (form.dataset.reverseGeocoding === '1') {
            locationStatus.textContent = 'GPS siap. Mencari nama lokasi…';
            try {
                const response = await fetch('/lokasi', {
                    method: 'POST',
                    body: new URLSearchParams({
                        csrf: form.elements.csrf.value,
                        latitude: latitude.value,
                        longitude: longitude.value,
                    }),
                });
                if (response.ok && !response.redirected) {
                    address = (await response.json()).name;
                }
            } catch {
                // The GPS fix is still usable with a manually entered address.
            }
        }
        if (!locationName.value.trim() || locationName.value === suggestedLocation) {
            locationName.value = address ?? '';
        }
        suggestedLocation = address ?? '';
        locationStatus.textContent = locationName.value.trim()
            ? accuracy
            : accuracy + ' Isi nama tempat atau alamat.';
        getLocation.textContent = 'Perbarui lokasi GPS';
        getLocation.disabled = false;
        updateSend();
    }

    locationName.addEventListener('input', updateSend);
    getLocation.addEventListener('click', () => {
        if (!window.isSecureContext || !navigator.geolocation) {
            locationStatus.textContent = 'GPS memerlukan HTTPS atau localhost dan browser yang mendukung lokasi.';
            return;
        }
        latitude.value = '';
        longitude.value = '';
        updateSend();
        getLocation.disabled = true;
        locationStatus.textContent = 'Mencari lokasi…';
        navigator.geolocation.getCurrentPosition(usePosition, error => {
            locationStatus.textContent = error.code === 1
                ? 'Izinkan akses lokasi di browser, lalu coba lagi.'
                : 'Lokasi belum ditemukan. Aktifkan lokasi perangkat, lalu coba lagi.';
            getLocation.disabled = false;
        }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
    });

    form.addEventListener('submit', event => {
        if (!photo || Date.now() - locationTaken > locationLifetime) {
            event.preventDefault();
            latitude.value = '';
            longitude.value = '';
            locationStatus.textContent = 'Ambil ulang lokasi GPS untuk mengirim presensi.';
            updateSend();
            return;
        }
        send.disabled = true;
        send.textContent = 'Menyimpan…';
    });

    form.addEventListener('formdata', event => {
        if (photo) event.formData.set('photo', photo, 'presensi.jpg');
    });

    window.addEventListener('pagehide', stopCamera);
}
