var scanner = new Instascan.Scanner({ video: document.getElementById('preview') });
var cameras = [];
var current = 0;

// get the cameras and start the first one
Instascan.Camera.getCameras().then(function (list) {
    cameras = list;
    scanner.start(cameras[current]);
});

// the Flip button goes to the next camera
document.getElementById('flipButton').onclick = function () {
    current = (current + 1) % cameras.length;
    scanner.start(cameras[current]);
};

// when a QR code is scanned, show what it says
scanner.addListener('scan', function (content) {
    document.getElementById('feedback').innerHTML = content;
});