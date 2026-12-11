console.log('qr_script.js loaded');

var opts = {
    continuous: true,
    video: document.getElementById('preview'),
    mirror: false,
    captureImage: false,
    backgroundScan: true,
    refractoryPeriod: 5000,
    scanPeriod: 1
};

var scanner = new Instascan.Scanner(opts);

var facing = 'environment';   // 'environment' = back camera, 'user' = front camera

function showError(e) {
    document.getElementById('feedback').innerHTML = 'Camera error: ' + e.name + ' - ' + e.message;
}

// builds a camera object that InstaScan can start and stop
function makeCamera(mode) {
    var stream = null;
    return {
        start: function () {
            return navigator.mediaDevices.getUserMedia({
                audio: false,
                video: { facingMode: mode }
            }).then(function (s) {
                stream = s;
                return s;
            });
        },
        stop: function () {
            if (stream) {
                stream.getTracks().forEach(function (t) { t.stop(); });
                stream = null;
            }
        }
    };
}

scanner.start(makeCamera(facing)).catch(showError);
document.getElementById('flipButton').onclick = function () {
    if (facing === 'environment') {
        facing = 'user';
    } else {
        facing = 'environment';
    }
    console.log(facing);
    scanner.stop();
    scanner.start(makeCamera(facing));

};

scanner.addListener('scan', function (content) {
    console.log(content);
    document.getElementById('feedback').innerHTML = content;
});