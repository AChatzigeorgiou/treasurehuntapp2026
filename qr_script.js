console.log('qr_script.js loaded');

var video = document.getElementById('preview');
var feedback = document.getElementById('feedback');
var flipButton = document.getElementById('flipButton');

function showError(e) {
    var name = (e && e.name) ? e.name : 'Error';
    var message = (e && e.message) ? e.message : e;
    feedback.textContent = 'Camera error: ' + name + ' - ' + message;
    console.error(e);
}

// stop early with a clear message if the InstaScan file did not load
if (typeof Instascan === 'undefined') {
    feedback.textContent = 'Scanner library failed to load. Check the script path in the HTML.';
    throw new Error('Instascan is not defined');
}

var opts = {
    continuous: true,
    video: video,
    mirror: false,
    captureImage: false,
    backgroundScan: true,
    refractoryPeriod: 5000,
    scanPeriod: 1
};

var scanner = new Instascan.Scanner(opts);

var facing = 'environment';   // 'environment' = back camera, 'user' = front camera

// builds a camera object that InstaScan can start and stop
function makeCamera(mode) {
    var stream = null;
    return {
        id: mode,
        name: mode,
        start: function () {
            return navigator.mediaDevices.getUserMedia({
                audio: false,
                video: { facingMode: mode }
            }).then(function (s) {
                stream = s;
                video.srcObject = s;
                video.classList.toggle('front', mode === 'user');
                var p = video.play();
                if (p && p.catch) { p.catch(function () {}); }
                return s;
            });
        },
        stop: function () {
            if (stream) {
                stream.getTracks().forEach(function (t) { t.stop(); });
                stream = null;
            }
            video.srcObject = null;
        }
    };
}

function startScanner() {
    return scanner.start(makeCamera(facing)).catch(showError);
}

flipButton.onclick = function () {
    facing = (facing === 'environment') ? 'user' : 'environment';
    console.log(facing);
    feedback.textContent = 'Switching camera...';

    scanner.stop()
        .then(function () {
            feedback.textContent = 'Point the camera at a QR code';
            return startScanner();
        })
        .catch(showError);
};

scanner.addListener('scan', function (content) {
    console.log(content);
    feedback.textContent = content;     // textContent so scanned text is never run as HTML
});

startScanner();