# 🎨 Paint App — Hand Gesture Drawing

A modern, interactive drawing application with hand gesture recognition using MediaPipe. Draw, erase, and select colors using just your hand gestures—no mouse or keyboard required!

## ✨ Features

### Drawing Tools
- **✏️ Brush** — Freehand drawing with adjustable brush size
- **🧹 Eraser** — Remove content with customizable eraser size
- **🪣 Fill** — Flood fill tool for instant color filling
- **🔍 Eyedropper** — Pick any color from the canvas
- **Shapes** — Draw rectangles, circles, lines, and arrows
  - ▭ Rectangle (outline)
  - ▬ Filled Rectangle
  - ○ Circle (outline)
  - ● Filled Circle
  - ╱ Line
  - ➜ Arrow

### Color Control
- **Color Picker** — Full spectrum color selection
- **8 Quick Presets** — One-click color switching
- **Color Wheel** — Interactive HSL-based color wheel (gesture-activated)
- **Brightness Slider** — Adjust color brightness on the fly

### Canvas Controls
- **Opacity Slider** — Adjust brush transparency (5-100%)
- **Undo/Redo** — Full editing history (up to 30 states)
- **Clear All** — Wipe the entire canvas
- **Save PNG** — Download your artwork as PNG image

### Hand Gesture Recognition 📷
Control the app with hand gestures (requires camera access):

| Gesture | Action |
|---------|--------|
| ☝️ **Index Finger Extended** | Draw mode |
| ✋ **Open Hand** | Erase mode |
| ✌️ **Two Fingers** | Pause/Neutral |
| 🤏 **Pinch** | Open interactive color wheel |
| 👊 **Fist** | Turn off camera |

### Keyboard Shortcuts
- **B** — Brush tool
- **E** — Eraser tool
- **F** — Fill tool
- **R** — Rectangle tool
- **C** — Circle tool
- **L** — Line tool
- **I** — Eyedropper tool
- **Ctrl+Z** — Undo
- **Ctrl+Y** — Redo

## 📁 Project Structure

```
paint/
├── paint.html          # HTML structure
├── paint.css           # Styling and layouts
├── paint.js            # JavaScript logic and gesture recognition
└── README.md          # This file
```

## 🚀 Getting Started

### Requirements
- Modern web browser with:
  - Canvas API support
  - getUserMedia (WebRTC) for camera access
  - ES6 JavaScript support
- Webcam/camera for hand gesture features (optional)

### Installation

1. **Clone or download** the repository
2. **Navigate** to the paint folder
3. **Open** `paint.html` in your web browser
4. **Allow camera access** when prompted (for gesture recognition)

**No installation or build process required!** Just open the HTML file.

## 🎮 Usage

### Mouse/Touch Drawing
1. Select a tool from the toolbar
2. Click and drag on the canvas to draw
3. Use sliders to adjust brush size, eraser size, and opacity
4. Click color presets or use the color picker to change colors

### Hand Gesture Drawing
1. Click the **📷 Camera button** to enable gesture recognition
2. Show your hand to the camera
3. Use the gestures listed above to control the app
4. Your hand skeleton will be displayed in the camera feed (for debugging)

### Color Wheel (Gesture-Activated)
1. Make a **pinch gesture** (thumb touching index finger) to open the color wheel
2. Move your **index finger** over the wheel to select a color
3. **Open your hand** to confirm the color selection

## 🛠️ Technical Details

### Technologies Used
- **HTML5 Canvas** — Drawing and rendering
- **MediaPipe Hands** — Hand pose detection and gesture recognition
- **WebRTC** — Camera access
- **Vanilla JavaScript** — No external dependencies (except MediaPipe)

### Hand Detection
- Uses **MediaPipe Hands** library for real-time hand landmark detection
- Detects 21 hand keypoints for gesture classification
- Supports single-hand input
- ~30fps gesture recognition on modern devices

### Gesture Classification
- **Extended Fingers Count** — Determines erase vs. draw
- **Pinch Detection** — Thumb-index distance threshold
- **Fist Detection** — Curled finger analysis
- **Stability Filter** — Reduces jitter with frame buffering

### Canvas Features
- **Undo/Redo Stack** — Maintains up to 30 drawing states
- **Smooth Drawing** — Exponential smoothing for gesture input
- **Opacity Support** — Per-stroke transparency
- **Flood Fill Algorithm** — BFS-based color filling

## 📱 Browser Compatibility

| Browser | Support |
|---------|---------|
| Chrome/Chromium | ✅ Full support |
| Firefox | ✅ Full support |
| Safari | ✅ Full support (iOS 14.5+) |
| Edge | ✅ Full support |

**Note:** Camera/gesture features require HTTPS in production environments (except localhost).

## 🎨 Color Presets

Default colors included:
- 🔴 Orange Red (`#ff5533`)
- 🟡 Gold (`#ffcc00`)
- 🔵 Cyan (`#00ccff`)
- 🟢 Green (`#22cc66`)
- 🟣 Magenta (`#cc44ff`)
- 🩷 Pink (`#ff3366`)
- ⚫ Black (`#111111`)
- ⚪ White (`#ffffff`)

## 🐛 Troubleshooting

### Camera not working
- **Check browser permissions** — Allow camera access in browser settings
- **Use HTTPS** — Some browsers require secure context (localhost is OK for development)
- **Refresh page** — Try reloading if MediaPipe library fails to load
- **Check console** — Look for error messages in browser DevTools (F12)

### Hand gestures not recognized
- **Improve lighting** — Ensure good lighting conditions
- **Show full hand** — Keep your entire hand visible to the camera
- **Stable position** — Hold your hand steady for gesture confirmation
- **Close distance** — Keep hand within ~60cm of camera

### Drawing lag or stuttering
- **Close other applications** — Free up system resources
- **Reduce screen resolution** — Temporarily lower for smoother performance
- **Disable gesture mode** — Use mouse/touch if camera processing is slow

## 📝 File Descriptions

### paint.html
- Semantic HTML5 structure
- Toolbar with tool buttons and controls
- Canvas container for drawing
- Camera overlay for gesture visualization
- Color wheel popup element
- Toast notification system

### paint.css
- CSS custom properties (variables) for theming
- Dark theme design with accent colors
- Responsive toolbar layout
- Canvas and overlay styling
- Animation definitions (pulse effect)
- Color wheel popup styling

### paint.js
- **Canvas setup** — Initialization and resize handling
- **Drawing tools** — Brush, eraser, fill, shapes implementation
- **Event handlers** — Mouse, touch, and keyboard events
- **Undo/Redo system** — History stack management
- **Color wheel** — HSL-based color picker with wheel rendering
- **Hand tracking** — MediaPipe integration and gesture classification
- **Gesture recognition** — Pinch, fist, draw, erase detection
- **Render loop** — RequestAnimationFrame-based visualization

## 🎯 Keyboard-Only Mode

If camera access is unavailable, the app works perfectly with:
- **Mouse** — Click and drag to draw
- **Touch** — Touch and drag on mobile devices
- **Keyboard** — Tool selection and undo/redo

## 🚀 Potential Improvements

- [ ] Save/export to cloud
- [ ] Undo/redo history persistence
- [ ] Adjustable hand tracking sensitivity
- [ ] Multiple hand support for collaborative drawing
- [ ] Drawing layer system
- [ ] Text tool with font selection
- [ ] Gradient fills
- [ ] Filter effects (blur, contrast, etc.)

## 📄 License

This project is open source. Feel free to use, modify, and distribute as needed.

## 🤝 Contributing

Found a bug or have a feature idea? Feel free to report it or submit improvements!

## 📞 Support

- **Check the console** (F12) for error messages
- **Review the troubleshooting section** above
- **Test in a different browser** to isolate issues

---

**Built with ❤️ using vanilla JavaScript, HTML5 Canvas, and MediaPipe**

Enjoy painting! 🎨✨
