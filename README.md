# DriftScope

**How much did your new mount reduce vibration?** Use video to compare the motion of a printer frame, motor housing or camera support before and after an adjustment.

[Open the interactive lab](https://natecode90.github.io/driftscope/) · [Download a synthetic test clip](motion.webm)

The entire application fits in one HTML file. No account, tracking service, model download or build step. Camera access needs HTTPS or localhost and your permission. Video files are processed in the browser.

## Try it in a minute

1. Open the demo. The simulated motor moves horizontally at 5 Hz and vertically at 3 Hz. Its base moves with the simulated camera.
2. Click **Try braced mount**. The simulation reduces horizontal amplitude from 6 to 1.5 pixels. Compare the measured RMS change with the ideal 75% reduction. Sampling and image quantization affect the result.
3. Switch the axis to inspect the other component. Export the underlying time series as CSV.

## Try a real file or camera

Select **Open video** and use the start slider. Tap a distinctive corner on the moving object. For a fixed reference, select **Reference** and tap a stationary feature in the same plane. Start the measurement. For a controlled input, open the supplied six-second WebM file, select the centres of its two checkerboards and look for a 4 Hz horizontal signal. It combines a 7 px amplitude target with a shared 1 Hz, 4 px amplitude translation, rounded to whole pixels.

Use **Measure span** on two endpoints of a known length. Divide the measured pixels by the length in millimetres. Enter that value as pixels per mm. Repeat calibration after any zoom, resolution or distance change. Use the same workflow, operating conditions and camera geometry for comparisons. A session baseline is held in memory.

## Inside the engine

- Decode into a canvas with a maximum dimension of 640 px and convert to grayscale. Reuse the first patch as a fixed template to limit cumulative drift.
- Search a local neighbourhood with zero-mean normalized cross-correlation. Refine the matching peak by fitting a parabola on each axis. Stop when correlation falls below 0.72. Repetitive patterns can still produce false matches.
- Subtract the reference displacement from the target displacement. Report the range and RMS around the mean on the selected axis.
- Fit a sine, cosine and constant to sample times at each trial frequency. Plot the fraction of variation explained. Scan from two cycles per recording to 40% of the mean sample rate, capped at 320 cycles per recording. This is a finite search, not a statistical significance test.
- Hide peak estimates for short, weak or badly gapped traces. A score below 35% explained variation suppresses the frequency readout. Slow-motion clips report playback frequency.

## Test

Run `node test.mjs` with Node 20+. The script runs the actual tracking and frequency engine in index.html. It checks 241 pairs of translated synthetic patches, twelve irregularly timed sinusoidal signals, flat textures, loss of tracking, duplicate timestamps and gaps.

## Boundaries

Files are sampled at 30 evenly spaced positions per second using sequential seeks to avoid dropped playback frames. Slow clips may repeat frames. The file scan therefore tops out near 12 Hz. The live camera uses requestVideoFrameCallback and actual media timestamps. The app processes at most 1,800 samples per run. Lighting changes, rolling shutter, aliasing, stabilization, motion blur and perspective can bias measurements. The reference removes translation only. A single scale assumes both points lie in a plane parallel to the image. Synthetic results do not establish physical accuracy. This is an educational tool, not a certified meter or safety monitor.

MIT license. Contributions with reproducible synthetic inputs are welcome.
