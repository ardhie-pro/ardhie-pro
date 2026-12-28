'use strict';

const form = document.querySelector('#absence-form');
const status = form.elements.status;
const upload = form.elements.doctor_letter;
const uploadField = document.querySelector('#doctor-letter-field');

function showSickUpload() {
    const sick = status.value === 'Sakit';
    uploadField.hidden = !sick;
    upload.disabled = !sick;
}

status.addEventListener('change', showSickUpload);
window.addEventListener('pageshow', showSickUpload);
upload.addEventListener('change', () => {
    const tooLarge = upload.files[0]?.size > Number(upload.dataset.maxSize);
    upload.setCustomValidity(tooLarge ? 'Pilih surat dokter berukuran maksimal 5 MB.' : '');
    if (tooLarge) upload.reportValidity();
});
showSickUpload();
