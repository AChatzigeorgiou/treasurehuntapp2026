var video = document.getElementById('preview');
var scanner = new Instascan.Scanner({ video: video, mirror: false });

var cameras = [];
var current = 0;

// start the camera number "current"
function startCamera() {
    scanner.start(cameras[current]).then(function () {
        // mirror the picture only for the front camera
        if (cameras[current].name.toLowerCase().indexOf("back") != -1) {
            video.style.transform = "none";
        } else {
            video.style.transform = "scaleX(-1)";
        }
    });
}

// switch to the next camera
function flipCamera() {
    current = current + 1;
    if (current >= cameras.length) {
        current = 0;
    }
    startCamera();
}

Instascan.Camera.getCameras().then(function (list) {
    cameras = list;

    if (cameras.length > 0) {
        // use the back camera first if there is one
        for (var i = 0; i < cameras.length; i++) {
            if (cameras[i].name.toLowerCase().indexOf("back") != -1) {
                current = i;
            }
        }
        startCamera();
    } else {
        document.getElementById('feedback').innerHTML = "No cameras found.";
    }

    // no point showing the flip button if there is only one camera
    if (cameras.length < 2) {
        document.getElementById('flipButton').style.display = "none";
    }
}).catch(function (e) {
    console.error(e);
    document.getElementById('feedback').innerHTML = "Could not open the camera. Please allow camera access.";
});

document.getElementById('flipButton').onclick = flipCamera;

scanner.addListener('scan', function (content) {
    document.getElementById('feedback').innerHTML = content;
});