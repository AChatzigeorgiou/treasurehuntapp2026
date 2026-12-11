// create the scanner and show the camera in the <video>
var scanner = new Instascan.Scanner({ video: document.getElementById('preview'), mirror: false });

// get the cameras and start one
Instascan.Camera.getCameras().then(function (cameras) {
    if (cameras.length > 0) {
        var chosen = cameras[0];

        // on a phone, use the back camera if there is one
        for (var i = 0; i < cameras.length; i++) {
            if (cameras[i].name.toLowerCase().indexOf("back") != -1) {
                chosen = cameras[i];
            }
        }

        scanner.start(chosen);
    } else {
        document.getElementById('feedback').innerHTML = "No cameras found.";
    }
}).catch(function (e) {
    console.error(e);
    document.getElementById('feedback').innerHTML = "Could not open the camera. Please allow camera access.";
});

// when a QR code is scanned, show what it says
scanner.addListener('scan', function (content) {
    document.getElementById('feedback').innerHTML = content;
});