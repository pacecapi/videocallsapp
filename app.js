const startButton = document.getElementById("startButton");
const offerButton = document.getElementById("offerButton");
const answerButton = document.getElementById("answerButton");
const setRemoteButton = document.getElementById("setRemoteButton");
const hangupButton = document.getElementById("hangupButton");
const copyLocalButton = document.getElementById("copyLocalButton");

const localVideo = document.getElementById("localVideo");
const remoteVideo = document.getElementById("remoteVideo");

const localDescription = document.getElementById("localDescription");
const remoteDescription = document.getElementById("remoteDescription");
const statusLabel = document.getElementById("status");

let localStream;
let peerConnection;

const iceServers = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
};

const updateStatus = (message) => {
  statusLabel.textContent = message;
};

const waitForIceGatheringComplete = (pc) =>
  new Promise((resolve) => {
    if (pc.iceGatheringState === "complete") {
      resolve();
      return;
    }

    const handleStateChange = () => {
      if (pc.iceGatheringState === "complete") {
        pc.removeEventListener("icegatheringstatechange", handleStateChange);
        resolve();
      }
    };

    pc.addEventListener("icegatheringstatechange", handleStateChange);
  });

const ensurePeerConnection = () => {
  if (peerConnection) {
    return peerConnection;
  }

  peerConnection = new RTCPeerConnection(iceServers);

  peerConnection.addEventListener("track", (event) => {
    const [remoteStream] = event.streams;
    if (remoteStream) {
      remoteVideo.srcObject = remoteStream;
    }
  });

  peerConnection.addEventListener("connectionstatechange", () => {
    updateStatus(`Connection state: ${peerConnection.connectionState}`);
  });

  if (localStream) {
    localStream.getTracks().forEach((track) => {
      peerConnection.addTrack(track, localStream);
    });
  }

  return peerConnection;
};

const startCamera = async () => {
  try {
    localStream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });
    localVideo.srcObject = localStream;
    ensurePeerConnection();

    offerButton.disabled = false;
    answerButton.disabled = true;
    setRemoteButton.disabled = false;
    hangupButton.disabled = false;
    updateStatus("Camera ready. You can create an offer or set a remote description.");
  } catch (error) {
    updateStatus(`Unable to access camera/microphone: ${error.message}`);
  }
};

const createOffer = async () => {
  const pc = ensurePeerConnection();
  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);
  await waitForIceGatheringComplete(pc);
  localDescription.value = JSON.stringify(pc.localDescription, null, 2);
  copyLocalButton.disabled = false;
  updateStatus("Offer created. Share the local description with your peer.");
  answerButton.disabled = true;
};

const createAnswer = async () => {
  const pc = ensurePeerConnection();
  const answer = await pc.createAnswer();
  await pc.setLocalDescription(answer);
  await waitForIceGatheringComplete(pc);
  localDescription.value = JSON.stringify(pc.localDescription, null, 2);
  copyLocalButton.disabled = false;
  updateStatus("Answer created. Send it back to the caller.");
};

const setRemote = async () => {
  if (!peerConnection) {
    ensurePeerConnection();
  }

  if (!remoteDescription.value.trim()) {
    updateStatus("Paste the remote offer/answer before setting it.");
    return;
  }

  try {
    const description = JSON.parse(remoteDescription.value);
    await peerConnection.setRemoteDescription(description);

    if (description.type === "offer") {
      answerButton.disabled = false;
      updateStatus("Remote offer set. Create an answer and send it back.");
    } else {
      updateStatus("Remote answer set. You should be connected.");
    }
  } catch (error) {
    updateStatus(`Failed to set remote description: ${error.message}`);
  }
};

const hangUp = () => {
  if (peerConnection) {
    peerConnection.close();
    peerConnection = null;
  }

  if (remoteVideo.srcObject) {
    remoteVideo.srcObject.getTracks().forEach((track) => track.stop());
    remoteVideo.srcObject = null;
  }

  localDescription.value = "";
  remoteDescription.value = "";
  copyLocalButton.disabled = true;
  offerButton.disabled = false;
  answerButton.disabled = true;
  setRemoteButton.disabled = false;
  hangupButton.disabled = true;
  updateStatus("Call ended. You can start again.");
};

const copyLocalDescription = async () => {
  if (!localDescription.value.trim()) {
    return;
  }

  try {
    await navigator.clipboard.writeText(localDescription.value);
    updateStatus("Local description copied to clipboard.");
  } catch (error) {
    updateStatus("Unable to copy. Select and copy manually.");
  }
};

startButton.addEventListener("click", startCamera);
offerButton.addEventListener("click", createOffer);
answerButton.addEventListener("click", createAnswer);
setRemoteButton.addEventListener("click", setRemote);
hangupButton.addEventListener("click", hangUp);
copyLocalButton.addEventListener("click", copyLocalDescription);
