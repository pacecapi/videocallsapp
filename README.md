# videocallsapp

A minimal WebRTC MVP for making video calls in the browser. It uses manual copy/paste signaling so you can run it without a backend server.

## Run locally

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` in two tabs or two browsers.

## How to use

1. Click **Start camera** in both tabs.
2. In the caller tab, click **Create offer** and copy the local description.
3. In the callee tab, paste the offer into **Remote description** and click **Set remote description**.
4. In the callee tab, click **Create answer** and copy the local description.
5. In the caller tab, paste the answer into **Remote description** and click **Set remote description**.
6. You should see both local and remote video feeds.
