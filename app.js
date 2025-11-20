document.addEventListener('DOMContentLoaded', () => {
    const urlInput = document.getElementById('urlInput');
    const pasteBtn = document.getElementById('pasteBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const btnText = downloadBtn.querySelector('.btn-text');
    const loader = downloadBtn.querySelector('.loader');
    const resultSection = document.getElementById('resultSection');
    const previewImage = document.getElementById('previewImage');
    const saveBtn = document.getElementById('saveBtn');
    const shareBtn = document.getElementById('shareBtn');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');

    // --- Event Listeners ---

    // Paste Button
    pasteBtn.addEventListener('click', async () => {
        try {
            const text = await navigator.clipboard.readText();
            urlInput.value = text;
            validateInput();
        } catch (err) {
            showToast('Failed to read clipboard', true);
        }
    });

    // Input Validation
    urlInput.addEventListener('input', validateInput);

    // Download Button
    downloadBtn.addEventListener('click', handleDownload);

    // Save Button (Real Download)
    saveBtn.addEventListener('click', async () => {
        const imageUrl = previewImage.src;
        if (!imageUrl) return;

        try {
            // Fetch the image as a blob
            const response = await fetch(imageUrl);
            const blob = await response.blob();

            // Create a temporary link to trigger download
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = 'instasaver_image.jpg'; // Default filename
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            showToast('Saved to Downloads!');
        } catch (error) {
            console.error(error);
            showToast('Failed to save image', true);
        }
    });

    // Share Button (Mock)
    shareBtn.addEventListener('click', () => {
        if (navigator.share) {
            navigator.share({
                title: 'InstaSaver Content',
                text: 'Check out this post!',
                url: urlInput.value
            }).catch(console.error);
        } else {
            showToast('Link copied to clipboard');
        }
    });

    // --- Functions ---

    function validateInput() {
        const url = urlInput.value.trim();
        // Simple check for instagram.com
        const isValid = url.includes('instagram.com');
        if (url.length > 0 && !isValid) {
            urlInput.style.borderColor = '#dc2743';
        } else {
            urlInput.style.borderColor = 'rgba(255, 255, 255, 0.1)';
        }
        return isValid;
    }

    async function handleDownload() {
        const url = urlInput.value.trim();

        if (!url) {
            showToast('Please paste a link first', true);
            return;
        }

        if (!validateInput()) {
            showToast('Invalid Instagram URL', true);
            return;
        }

        // Set Loading State
        setLoading(true);
        resultSection.classList.add('hidden');

        // Simulate API Call
        try {
            const data = await mockFetchMedia(url);
            updateUI(data);
            showToast('Download Ready!');
        } catch (error) {
            showToast(error.message, true);
        } finally {
            setLoading(false);
        }
    }

    function setLoading(isLoading) {
        downloadBtn.disabled = isLoading;
        if (isLoading) {
            btnText.classList.add('hidden');
            loader.classList.remove('hidden');
        } else {
            btnText.classList.remove('hidden');
            loader.classList.add('hidden');
        }
    }

    function updateUI(data) {
        previewImage.src = data.thumbnail;
        resultSection.classList.remove('hidden');
        // Scroll to result
        resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    function showToast(message, isError = false) {
        toastMessage.textContent = message;
        const icon = toast.querySelector('i');

        if (isError) {
            icon.className = 'fa-solid fa-circle-exclamation';
            icon.style.color = '#dc2743';
        } else {
            icon.className = 'fa-solid fa-circle-check';
            icon.style.color = '#2ecc71';
        }

        toast.classList.remove('hidden');

        // Reset animation
        toast.style.animation = 'none';
        toast.offsetHeight; /* trigger reflow */
        toast.style.animation = 'fadeInOut 3s forwards';

        setTimeout(() => {
            toast.classList.add('hidden');
        }, 3000);
    }

    // --- Mock API Service ---
    // In a real app, this would call your backend or a RapidAPI endpoint
    function mockFetchMedia(url) {
        return new Promise((resolve) => {
            setTimeout(() => {
                // Return dummy data
                resolve({
                    type: 'image',
                    thumbnail: 'https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
                    downloadUrl: '#'
                });
            }, 2000); // 2 second delay to simulate network
        });
    }
});
