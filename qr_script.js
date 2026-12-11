//Finds the video in HTML to show the camera
var video = document.getElementById('preview');
//massages and qr results
var feedback = document.getElementById('feedback');
//button that changes the camera
var flipButton = document.getElementById('flipButton');


// stop early with a clear message if the InstaScan file did not load
if (typeof Instascan === 'undefined') {
    feedback.textContent = 'Scanner library failed to load. Check the script path in the HTML.';
    throw new Error('Instascan is not defined');
}
//qr scanner settings
var opts = {
    continuous: true, //scanning for qr codes
    video: video, //shows the camera on the page
    mirror: false, //stops the scanner from flipping
    captureImage: false, //to not save any picture
    backgroundScan: true,
    refractoryPeriod: 5000,
    scanPeriod: 1 //this is how often the scanner is going to scan for qr codes
};
//creates the qr scanner with the settings
var scanner = new Instascan.Scanner(opts);

var facing = 'environment'; // makes back camera pop up first

// sets up the camera
function makeCamera(mode) {
    var stream = null;
    return {
        id: mode,
        name: mode,
        start: function () {
            //asks user for permission
            return navigator.mediaDevices.getUserMedia({
                audio: false, //no audio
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
                //clears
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
    //changes between front and back camera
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
    alert("QR CODE FOUND: " + content);
    console.log(content);
    feedback.textContent = content;
});

startScanner();