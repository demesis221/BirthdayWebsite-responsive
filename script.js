document.addEventListener("DOMContentLoaded", function () {
    // Elements
    const cake = document.querySelector(".cake");
    const candleCountDisplay = document.getElementById("candleCount");
    const playPauseBtn = document.getElementById("play-pause");
    const prevPhotoBtn = document.getElementById("prev-photo");
    const nextPhotoBtn = document.getElementById("next-photo");
    const galleryImages = document.querySelectorAll(".gallery-img");
    const wishMessage = document.getElementById("wish-message");
    const finalMessage = document.querySelector(".final-message");
    const balloonsContainer = document.querySelector(".balloons-container");
   
    // State variables
    let candleCount = 0;
    let isPlaying = false;
    let currentImageIndex = 0;
    let isListening = false;
    let blowDetected = false;
    
    // Single audio instance
    let audio = new Audio('hbd.mp3');
    
    audio.onloadedmetadata = function() {
        console.log("Audio loaded successfully");
    };
    
    audio.onerror = function() {
        console.error("Error loading audio file");
        // Fallback for missing audio file
        playPauseBtn.textContent = "❌ Audio not found";
        playPauseBtn.disabled = true;
    };
    
    // Function to toggle play/pause
    function toggleAudio() {
        if (isPlaying) {
            audio.pause();
            playPauseBtn.innerHTML = "&#9654; Play";
        } else {
            // Play with catch for browser autoplay restrictions
            const playPromise = audio.play();
            
            if (playPromise !== undefined) {
                playPromise.then(_ => {
                    playPauseBtn.innerHTML = "&#9208; Pause";
                }).catch(error => {
                    console.error("Autoplay prevented:", error);
                    alert("Please interact with the page first before playing audio (browser security policy)");
                    isPlaying = false; // Reset if play fails
                    return;
                });
            }
            playPauseBtn.innerHTML = "&#9208; Pause";
        }
        isPlaying = !isPlaying;
    }
    
    // Create confetti canvas - ensure the library is correctly loaded
    try {
        // Check if ConfettiGenerator exists
        if (typeof ConfettiGenerator === 'undefined') {
            console.error("Confetti library not loaded");
            loadConfettiScript();
        } else {
            initConfetti();
        }
    } catch (e) {
        console.error("Error with confetti:", e);
        loadConfettiScript();
    }
   
    function loadConfettiScript() {
        const script = document.createElement('script');
        script.src = "https://cdn.jsdelivr.net/npm/confetti-js@0.0.18/dist/index.min.js";
        script.onload = initConfetti;
        script.onerror = function() {
            console.error("Failed to load confetti script");
        };
        document.head.appendChild(script);
    }
   
    function initConfetti() {
        const confettiCanvas = document.createElement('canvas');
        confettiCanvas.id = 'confetti-canvas';
        confettiCanvas.style.position = 'fixed';
        confettiCanvas.style.width = '100%';
        confettiCanvas.style.height = '100%';
        confettiCanvas.style.top = '0';
        confettiCanvas.style.left = '0';
        confettiCanvas.style.zIndex = '-1';
        confettiCanvas.style.pointerEvents = 'none';
        document.body.appendChild(confettiCanvas);
       
        const confettiSettings = {
            target: 'confetti-canvas',
            max: 150,
            size: 1.5,
            animate: true,
            props: ['circle', 'square', 'triangle', 'line'],
            colors: [[165,104,246],[230,61,135],[0,199,228],[253,214,126]],
            clock: 25
        };
       
        try {
            const confetti = new ConfettiGenerator(confettiSettings);
            confetti.render();
           
            // Store confetti in window for later use
            window.birthdayConfetti = confetti;
        } catch (e) {
            console.error("Error initializing confetti:", e);
        }
    }
   
    // Create balloons
    function createBalloons() {
        const colors = ['#ff9ff3', '#fd79a8', '#e84393', '#a29bfe', '#6c5ce7'];
       
        for (let i = 0; i < 15; i++) {
            const balloon = document.createElement('div');
            balloon.classList.add('balloon');
            balloon.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            balloon.style.left = `${Math.random() * 100}%`;
            balloon.style.animationDelay = `${Math.random() * 15}s`;
            balloon.style.setProperty('--random', Math.random() * 2 - 1);
            balloonsContainer.appendChild(balloon);
        }
    }
    
    if (cake && !cake.querySelector('.icing')) {
        const icing = document.createElement('div');
        icing.classList.add('icing');
        cake.appendChild(icing);
    }
   
    // Add candle function
    function addCandle() {
        const candle = document.createElement('div');
        candle.classList.add('candle');
   
        // Random position on top of cake - centered but with random offset
        const offset = Math.floor(Math.random() * 200) - 100;
        candle.style.transform = `translateX(calc(-50% + ${offset}px))`;
   
        // Append to cake
        cake.appendChild(candle);
   
        // Ensure the count increases only by 1
        candleCount += 1;
   
        // Update candle count display
        if (candleCountDisplay) {
            candleCountDisplay.textContent = candleCount;
        }
    }
    
    function blowOutCandles() {
        const candles = document.querySelectorAll('.candle');
   
        if (candles.length === 0) return; // Prevents unnecessary execution
   
        candles.forEach(candle => {
            // Add a class to simulate the flame going out before removal
            candle.classList.add('blown-out');
   
            // Remove the candle after animation
            setTimeout(() => {
                candle.remove();
            }, 500);
        });
   
        // Reset candle count
        candleCount = 0;
        if (candleCountDisplay) {
            candleCountDisplay.textContent = candleCount;
        }
        
        // Start playing music when candles are blown out
        if (!isPlaying) {
            const playPromise = audio.play();
            
            if (playPromise !== undefined) {
                playPromise.then(_ => {
                    isPlaying = true;
                    if (playPauseBtn) {
                        playPauseBtn.innerHTML = "&#9208; Pause";
                    }
                }).catch(error => {
                    console.error("Audio play failed:", error);
                });
            }
        }
   
        // Show wish message if it exists
        const wishMessage = document.getElementById("wish-message");
        if (wishMessage) {
            wishMessage.classList.remove('hidden');
   
            setTimeout(() => {
                wishMessage.classList.add('hidden');
   
                // Show final message if it exists and hasn't been shown yet
                const finalMessage = document.querySelector(".final-message");
                if (finalMessage && !finalMessage.classList.contains('shown')) {
                    setTimeout(() => {
                        finalMessage.classList.remove('hidden');
                        finalMessage.classList.add('shown');
                    }, 1000);
                }
            }, 3000);
        }
    }

    // Gallery image navigation
    function showImage(index) {
        galleryImages.forEach((img, i) => {
            img.classList.remove('active');
            if (i === index) {
                img.classList.add('active');
            }
        });
    }
   
    // Event Listeners
    if (cake) {
        cake.addEventListener("click", function() {
            addCandle();
           
            // Start listening for blowing after adding first candle
            if (candleCount === 1 && !isListening) {
                startListeningForBlow();
            }
        });
    } else {
        console.error("Cake element not found!");
    }
   
    if (prevPhotoBtn && nextPhotoBtn) {
        prevPhotoBtn.addEventListener("click", function() {
            currentImageIndex = (currentImageIndex - 1 + galleryImages.length) % galleryImages.length;
            showImage(currentImageIndex);
        });
       
        nextPhotoBtn.addEventListener("click", function() {
            currentImageIndex = (currentImageIndex + 1) % galleryImages.length;
            showImage(currentImageIndex);
        });
    } else {
        console.error("Gallery navigation buttons not found!");
    }
   
    // Updated play/pause button functionality
    if (playPauseBtn) {
        playPauseBtn.addEventListener("click", toggleAudio);
    } else {
        console.error("Play/pause button not found!");
    }
   
    function startListeningForBlow() {
        if (!isListening && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            isListening = true;
           
            navigator.mediaDevices.getUserMedia({ audio: true })
                .then(function(stream) {
                    try {
                        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                        const analyser = audioContext.createAnalyser();
                        const microphone = audioContext.createMediaStreamSource(stream);
                       
                        let javascriptNode;
                       
                        if (audioContext.createScriptProcessor) {
                            javascriptNode = audioContext.createScriptProcessor(2048, 1, 1);
                           
                            analyser.smoothingTimeConstant = 0.8;
                            analyser.fftSize = 1024;
                           
                            microphone.connect(analyser);
                            analyser.connect(javascriptNode);
                            javascriptNode.connect(audioContext.destination);
                           
                            javascriptNode.onaudioprocess = function() {
                                const array = new Uint8Array(analyser.frequencyBinCount);
                                analyser.getByteFrequencyData(array);
                                let values = 0;
                               
                                for (let i = 0; i < array.length; i++) {
                                    values += array[i];
                                }
                               
                                const average = values / array.length;
                               
                                // Detect blow (threshold adjusted for sensitivity)
                                if (average > 30 && !blowDetected && candleCount > 0) {
                                    blowDetected = true;
                                    blowOutCandles();
                                   
                                    // Reset after a short delay
                                    setTimeout(() => {
                                        blowDetected = false;
                                    }, 3000);
                                }
                            };
                        } else {
                            console.error("AudioContext not supported");
                            setupFallbackDetection();
                        }
                    } catch (e) {
                        console.error("Error setting up audio processing:", e);
                        setupFallbackDetection();
                    }
                })
                .catch(function(err) {
                    console.error('Error accessing microphone:', err);
                    isListening = false;
                    setupFallbackDetection();
                });
        } else {
            console.warn("Media devices not supported");
            setupFallbackDetection();
        }
    }
   
    function setupFallbackDetection() {
        console.info("Setting up fallback blow detection (double-click)");
        cake.addEventListener("dblclick", function() {
            if (candleCount > 0) {
                blowOutCandles();
            }
        });
       
        // Add instruction for users if needed
        const cakeInstructions = document.querySelector(".cake-section p");
        if (cakeInstructions) {
            cakeInstructions.textContent = "Click on the cake to add candles, then double-click to blow them out!";
        }
    }
});
