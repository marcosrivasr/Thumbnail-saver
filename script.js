class YouTubeThumbnailSaver {
    constructor() {
        this.savedThumbnails = JSON.parse(localStorage.getItem('savedThumbnails')) || [];
        this.initializeEventListeners();
        this.displaySavedThumbnails();
    }

    initializeEventListeners() {
        const saveBtn = document.getElementById('saveBtn');
        const confirmSaveBtn = document.getElementById('confirmSaveBtn');
        const cancelBtn = document.getElementById('cancelBtn');
        const videoUrlInput = document.getElementById('videoUrl');

        saveBtn.addEventListener('click', () => this.handleSaveThumbnail());
        confirmSaveBtn.addEventListener('click', () => this.confirmSave());
        cancelBtn.addEventListener('click', () => this.cancelPreview());
        
        videoUrlInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleSaveThumbnail();
            }
        });
    }

    extractVideoId(url) {
        const patterns = [
            /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
            /youtube\.com\/v\/([^&\n?#]+)/,
            /youtube\.com\/shorts\/([^&\n?#]+)/
        ];

        for (let pattern of patterns) {
            const match = url.match(pattern);
            if (match && match[1]) {
                return match[1];
            }
        }
        return null;
    }

    getThumbnailUrl(videoId, quality = 'maxresdefault') {
        return `https://img.youtube.com/vi/${videoId}/${quality}.jpg`;
    }

    async handleSaveThumbnail() {
        const videoUrl = document.getElementById('videoUrl').value.trim();
        
        if (!videoUrl) {
            alert('Please enter a YouTube URL');
            return;
        }

        const videoId = this.extractVideoId(videoUrl);
        
        if (!videoId) {
            alert('Invalid YouTube URL. Please check the URL and try again.');
            return;
        }

        try {
            const thumbnailUrl = this.getThumbnailUrl(videoId);
            await this.showPreview(videoId, videoUrl, thumbnailUrl);
        } catch (error) {
            console.error('Error fetching thumbnail:', error);
            alert('Error loading thumbnail. Please try again.');
        }
    }

    async showPreview(videoId, videoUrl, thumbnailUrl) {
        const previewSection = document.getElementById('previewSection');
        const thumbnailPreview = document.getElementById('thumbnailPreview');
        const descriptionInput = document.getElementById('description');

        thumbnailPreview.src = thumbnailUrl;
        thumbnailPreview.onload = () => {
            previewSection.style.display = 'block';
            previewSection.scrollIntoView({ behavior: 'smooth' });
        };

        thumbnailPreview.onerror = () => {
            const fallbackUrl = this.getThumbnailUrl(videoId, 'hqdefault');
            thumbnailPreview.src = fallbackUrl;
        };

        this.currentVideoData = {
            videoId: videoId,
            videoUrl: videoUrl,
            thumbnailUrl: thumbnailUrl
        };

        descriptionInput.value = '';
    }

    confirmSave() {
        const description = document.getElementById('description').value.trim();
        
        if (!description) {
            alert('Please add a description for this thumbnail');
            return;
        }

        const thumbnailData = {
            ...this.currentVideoData,
            description: description,
            dateAdded: new Date().toISOString(),
            id: Date.now()
        };

        this.savedThumbnails.push(thumbnailData);
        this.saveThumbnailsToLocalStorage();
        this.displaySavedThumbnails();
        this.resetForm();

        alert('Thumbnail saved successfully!');
    }

    cancelPreview() {
        this.resetForm();
    }

    resetForm() {
        document.getElementById('videoUrl').value = '';
        document.getElementById('description').value = '';
        document.getElementById('previewSection').style.display = 'none';
        this.currentVideoData = null;
    }

    saveThumbnailsToLocalStorage() {
        localStorage.setItem('savedThumbnails', JSON.stringify(this.savedThumbnails));
    }

    displaySavedThumbnails() {
        const thumbnailGrid = document.getElementById('thumbnailGrid');
        
        if (this.savedThumbnails.length === 0) {
            thumbnailGrid.innerHTML = '<p class="no-thumbnails">No thumbnails saved yet</p>';
            return;
        }

        thumbnailGrid.innerHTML = this.savedThumbnails
            .sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded))
            .map(thumbnail => this.createThumbnailCard(thumbnail))
            .join('');
    }

    createThumbnailCard(thumbnail) {
        const date = new Date(thumbnail.dateAdded).toLocaleDateString();
        
        return `
            <div class="thumbnail-card" data-id="${thumbnail.id}">
                <div class="thumbnail-image-container">
                    <img src="${thumbnail.thumbnailUrl}" alt="Thumbnail" class="thumbnail-image" />
                    <div class="thumbnail-overlay">
                        <button onclick="app.openVideo('${thumbnail.videoUrl}')" class="overlay-btn">
                            <span>▶</span>
                        </button>
                        <button onclick="app.copyThumbnailUrl('${thumbnail.thumbnailUrl}')" class="overlay-btn">
                            <span>📋</span>
                        </button>
                        <button onclick="app.deleteThumbnail(${thumbnail.id})" class="overlay-btn delete-btn">
                            <span>🗑</span>
                        </button>
                    </div>
                </div>
                <div class="thumbnail-info">
                    <p class="thumbnail-description">${thumbnail.description}</p>
                    <p class="thumbnail-date">Saved: ${date}</p>
                    <p class="thumbnail-url">
                        <a href="${thumbnail.videoUrl}" target="_blank" title="Open YouTube video">
                            ${this.shortenUrl(thumbnail.videoUrl)}
                        </a>
                    </p>
                </div>
            </div>
        `;
    }

    shortenUrl(url) {
        return url.length > 40 ? url.substring(0, 37) + '...' : url;
    }

    openVideo(videoUrl) {
        window.open(videoUrl, '_blank');
    }

    copyThumbnailUrl(thumbnailUrl) {
        navigator.clipboard.writeText(thumbnailUrl).then(() => {
            alert('Thumbnail URL copied to clipboard!');
        }).catch(() => {
            const textArea = document.createElement('textarea');
            textArea.value = thumbnailUrl;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            alert('Thumbnail URL copied to clipboard!');
        });
    }

    deleteThumbnail(id) {
        if (confirm('Are you sure you want to delete this thumbnail?')) {
            this.savedThumbnails = this.savedThumbnails.filter(thumbnail => thumbnail.id !== id);
            this.saveThumbnailsToLocalStorage();
            this.displaySavedThumbnails();
        }
    }
}

const app = new YouTubeThumbnailSaver();