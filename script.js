// Gallery and lightbox functionality
class ImageGallery {
    constructor() {
        this.lightbox = document.getElementById('lightbox');
        this.lightboxImage = document.getElementById('lightboxImage');
        this.imageCounter = document.getElementById('imageCounter');
        this.imageCategory = document.getElementById('imageCategory');
        this.closeBtn = document.getElementById('closeLightbox');
        this.prevBtn = document.getElementById('prevImage');
        this.nextBtn = document.getElementById('nextImage');
        
        this.galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
        this.currentImageIndex = 0;
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.preloadImages();
    }
    
    bindEvents() {
        // Gallery item click events
        this.galleryItems.forEach((item, index) => {
            item.addEventListener('click', () => this.openLightbox(index));
            
            // Add keyboard support for gallery items
            item.setAttribute('tabindex', '0');
            item.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.openLightbox(index);
                }
            });
        });
        
        // Lightbox control events
        this.closeBtn.addEventListener('click', () => this.closeLightbox());
        this.prevBtn.addEventListener('click', () => this.prevImage());
        this.nextBtn.addEventListener('click', () => this.nextImage());
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
        
        // Click outside to close
        this.lightbox.addEventListener('click', (e) => {
            if (e.target === this.lightbox) {
                this.closeLightbox();
            }
        });
        
        // Touch events for mobile
        this.addTouchSupport();
        
        // Prevent context menu on images
        document.querySelectorAll('img').forEach(img => {
            img.addEventListener('contextmenu', (e) => e.preventDefault());
        });
    }
    
    openLightbox(index) {
        this.currentImageIndex = index;
        const galleryItem = this.galleryItems[index];
        const img = galleryItem.querySelector('img');
        const category = galleryItem.getAttribute('data-category');
        
        // Set image source and alt text
        this.lightboxImage.src = img.src;
        this.lightboxImage.alt = img.alt;
        
        // Update counter and category
        this.updateLightboxInfo(category);
        
        // Show lightbox with animation
        this.lightbox.style.display = 'flex';
        setTimeout(() => {
            this.lightbox.classList.add('active');
        }, 10);
        
        // Disable body scroll
        document.body.style.overflow = 'hidden';
        
        // Focus management
        this.closeBtn.focus();
        
        // Preload adjacent images
        this.preloadAdjacentImages();
    }
    
    closeLightbox() {
        this.lightbox.classList.remove('active');
        setTimeout(() => {
            this.lightbox.style.display = 'none';
            document.body.style.overflow = '';
        }, 300);
        
        // Return focus to the gallery item
        this.galleryItems[this.currentImageIndex].focus();
    }
    
    nextImage() {
        this.currentImageIndex = (this.currentImageIndex + 1) % this.galleryItems.length;
        this.updateLightboxImage();
    }
    
    prevImage() {
        this.currentImageIndex = this.currentImageIndex === 0 
            ? this.galleryItems.length - 1 
            : this.currentImageIndex - 1;
        this.updateLightboxImage();
    }
    
    updateLightboxImage() {
        const galleryItem = this.galleryItems[this.currentImageIndex];
        const img = galleryItem.querySelector('img');
        const category = galleryItem.getAttribute('data-category');
        
        // Fade out current image
        this.lightboxImage.style.opacity = '0';
        
        setTimeout(() => {
            this.lightboxImage.src = img.src;
            this.lightboxImage.alt = img.alt;
            this.updateLightboxInfo(category);
            
            // Fade in new image
            this.lightboxImage.style.opacity = '1';
        }, 150);
        
        // Preload adjacent images
        this.preloadAdjacentImages();
    }
    
    updateLightboxInfo(category) {
        this.imageCounter.textContent = `${this.currentImageIndex + 1} / ${this.galleryItems.length}`;
        this.imageCategory.textContent = category.charAt(0).toUpperCase() + category.slice(1);
    }
    
    handleKeyboard(e) {
        if (!this.lightbox.classList.contains('active')) return;
        
        switch(e.key) {
            case 'Escape':
                this.closeLightbox();
                break;
            case 'ArrowLeft':
                e.preventDefault();
                this.prevImage();
                break;
            case 'ArrowRight':
                e.preventDefault();
                this.nextImage();
                break;
        }
    }
    
    addTouchSupport() {
        let startX = 0;
        let startY = 0;
        let distX = 0;
        let distY = 0;
        
        this.lightboxImage.addEventListener('touchstart', (e) => {
            const touch = e.touches[0];
            startX = touch.clientX;
            startY = touch.clientY;
        }, { passive: true });
        
        this.lightboxImage.addEventListener('touchmove', (e) => {
            e.preventDefault();
        }, { passive: false });
        
        this.lightboxImage.addEventListener('touchend', (e) => {
            const touch = e.changedTouches[0];
            distX = touch.clientX - startX;
            distY = touch.clientY - startY;
            
            const threshold = 50;
            
            if (Math.abs(distX) > Math.abs(distY) && Math.abs(distX) > threshold) {
                if (distX > 0) {
                    this.prevImage();
                } else {
                    this.nextImage();
                }
            }
        }, { passive: true });
    }
    
    preloadImages() {
        // Preload all gallery images for better performance
        this.galleryItems.forEach(item => {
            const img = item.querySelector('img');
            const preloadImg = new Image();
            preloadImg.src = img.src;
        });
    }
    
    preloadAdjacentImages() {
        // Preload previous and next images
        const prevIndex = this.currentImageIndex === 0 
            ? this.galleryItems.length - 1 
            : this.currentImageIndex - 1;
        const nextIndex = (this.currentImageIndex + 1) % this.galleryItems.length;
        
        [prevIndex, nextIndex].forEach(index => {
            const img = this.galleryItems[index].querySelector('img');
            const preloadImg = new Image();
            preloadImg.src = img.src;
        });
    }
}

// Initialize gallery when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ImageGallery();
});

// Add loading states for images
document.addEventListener('DOMContentLoaded', () => {
    const images = document.querySelectorAll('.gallery-item img');
    
    images.forEach(img => {
        if (img.complete) {
            img.classList.add('loaded');
        } else {
            img.addEventListener('load', () => {
                img.classList.add('loaded');
            });
            
            img.addEventListener('error', () => {
                console.warn('Failed to load image:', img.src);
                img.alt = 'Image failed to load';
            });
        }
    });
});

// Intersection Observer for lazy loading enhancement
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.style.opacity = '1';
                observer.unobserve(img);
            }
        });
    });
    
    document.addEventListener('DOMContentLoaded', () => {
        const images = document.querySelectorAll('.gallery-item img');
        images.forEach(img => {
            img.style.opacity = '0.7';
            img.style.transition = 'opacity 0.3s ease';
            imageObserver.observe(img);
        });
    });
}

// Add smooth scrolling behavior for better UX
window.addEventListener('load', () => {
    // Ensure all images are loaded before finalizing layout
    const images = document.querySelectorAll('img');
    let loadedImages = 0;
    
    images.forEach(img => {
        if (img.complete) {
            loadedImages++;
        } else {
            img.addEventListener('load', () => {
                loadedImages++;
                if (loadedImages === images.length) {
                    document.body.classList.add('images-loaded');
                }
            });
        }
    });
    
    if (loadedImages === images.length) {
        document.body.classList.add('images-loaded');
    }
});
