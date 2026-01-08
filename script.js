document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const generateBtn = document.getElementById('generateBtn');
    const resetBtn = document.getElementById('resetBtn');
    const inputSection = document.querySelector('.input-section');
    const outputSection = document.getElementById('outputSection');

    // Inputs
    const payeeNameInput = document.getElementById('payeeName');
    const upiIdInput = document.getElementById('upiId');
    const amountInput = document.getElementById('amount');
    const noteInput = document.getElementById('note');

    // Display Elements
    const qrContainer = document.getElementById('qrcode');
    const displayAmount = document.getElementById('displayAmount');
    const displayName = document.getElementById('displayName');
    const transRef = document.getElementById('transRef');
    const payLink = document.getElementById('payLink');
    const shareBtn = document.getElementById('shareBtn');

    // Validation
    function validateInputs() {
        if (!upiIdInput.value.trim() || !upiIdInput.value.includes('@')) {
            alert('Please enter a valid UPI ID');
            return false;
        }
        return true;
    }

    // Generate Transaction Reference
    function generateRefID() {
        const timestamp = Date.now().toString().slice(-6);
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `TRX${timestamp}${random}`;
    }

    // Main Generate Function
    generateBtn.addEventListener('click', () => {
        if (!validateInputs()) return;

        const pa = upiIdInput.value.trim();
        const pnOriginal = payeeNameInput.value.trim();
        const pn = pnOriginal ? encodeURIComponent(pnOriginal) : '';
        const am = amountInput.value;
        const tnOriginal = noteInput.value.trim();
        const tn = tnOriginal ? encodeURIComponent(tnOriginal) : '';
        const refId = generateRefID();

        // Construct Unified Payment Interface (UPI) URI
        // Standard format: upi://pay?pa=...&pn=...&am=...&tn=...&tr=...&cu=INR
        // Only add parameters if they exist
        let uri = `upi://pay?pa=${pa}&cu=INR`;

        if (pn) uri += `&pn=${pn}`;
        if (am && am > 0) uri += `&am=${am}`;
        if (tn) uri += `&tn=${tn}`;

        // Always add ref ID for tracking if desired, or make optional. 
        // Usually good to have unique transaction ID.
        uri += `&tr=${refId}`;

        // Show Output
        inputSection.style.display = 'none';
        outputSection.style.display = 'block';

        // Update Details
        if (am && am > 0) {
            displayAmount.textContent = `₹${parseFloat(am).toFixed(2)}`;
        } else {
            displayAmount.textContent = 'Amount not specified';
        }

        displayName.textContent = pnOriginal ? `Paying: ${pnOriginal}` : `Paying: ${pa}`;
        transRef.textContent = refId;
        payLink.href = uri;

        // Generate QR
        qrContainer.innerHTML = ''; // Clear previous
        new QRCode(qrContainer, {
            text: uri,
            width: 200,
            height: 200,
            colorDark: "#000000",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.M
        });
    });

    // Reset Function
    resetBtn.addEventListener('click', () => {
        outputSection.style.display = 'none';
        inputSection.style.display = 'block';

        // Optional: clear inputs
        // payeeNameInput.value = '';
        // upiIdInput.value = '';
        // amountInput.value = '';
        // noteInput.value = '';
    });

    // Share/Copy Link Logic
    shareBtn.addEventListener('click', async () => {
        const urlPromise = payLink.href;
        try {
            await navigator.clipboard.writeText(urlPromise);
            const originalText = shareBtn.textContent;
            shareBtn.textContent = 'Copied!';
            setTimeout(() => shareBtn.textContent = originalText, 2000);
        } catch (err) {
            console.error('Failed to copy: ', err);
            prompt("Copy this link:", urlPromise);
        }
    });
});
