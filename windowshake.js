//=============================================================================
// WindowShakeWake.js
//=============================================================================
/*:
 * @target MZ
 * @plugindesc Allows the player to click and drag to physically shake the game window to wake up.
 * @Joy Flowers
 *
 * @param wakeUpSwitchId
 * @text Wake Up Switch ID
 * @type switch
 * @desc The switch that gets turned ON when the window is shaken enough.
 * @default 1
 *
 * @param shakeThreshold
 * @text Shake Threshold
 * @type number
 * @desc Total mouse movement distance required to trigger the switch.
 * @default 1000
 *
 * @help
 * This plugin allows the player to click and drag inside the game window 
 * to physically shake the application window. Once enough movement is 
 * accumulated, it turns on a designated switch.
 *
 * HOW TO USE:
 * 1. Configure the Switch ID and Threshold in the plugin parameters.
 * 2. Use a Script call in an event to start the mechanic:
 *    WindowShakeWake.start()
 * 3. Use a parallel event waiting for that Switch to be ON to proceed 
 *    with your "wake up" cutscene.
 *
 * IMPORTANT:
 * - Moving the OS window only works when deployed for Desktop (Windows/Mac/Linux) 
 *   and played in Windowed Mode. 
 * - If played in a browser or Fullscreen mode, the plugin will automatically 
 *   fall back to shaking the game screen internally instead of the OS window.
 */

(() => {
    const pluginName = "WindowShakeWake";
    const params = PluginManager.parameters(pluginName);
    
    const wakeUpSwitchId = Number(params.wakeUpSwitchId || 1);
    const shakeThreshold = Number(params.shakeThreshold || 1000);

    const WindowShakeWake = {
        isActive: false,
        isDragging: false,
        shakePower: 0,
        startMouseX: 0,
        startMouseY: 0,
        startWindowX: 0,
        startWindowY: 0,

        start: function() {
            this.isActive = true;
            this.shakePower = 0;
            this.isDragging = false;
        },

        stop: function() {
            this.isActive = false;
            this.isDragging = false;
        },

        update: function() {
            if (!this.isActive) return;

            // Check if the switch is already on, if so, stop the mechanic
            if ($gameSwitches.value(wakeUpSwitchId)) {
                this.stop();
                return;
            }

            // Desktop NW.js window detection
            const nwWin = (typeof nw !== 'undefined') ? nw.Window.get() : null;
            const isFullscreen = Graphics.isFullscreen();

            // Start Drag
            if (TouchInput.isTriggered()) {
                this.isDragging = true;
                this.startMouseX = TouchInput.x;
                this.startMouseY = TouchInput.y;

                if (nwWin && !isFullscreen) {
                    this.startWindowX = nwWin.x;
                    this.startWindowY = nwWin.y;
                }
            }

            // While Dragging
            if (this.isDragging && TouchInput.isPressed()) {
                const dx = TouchInput.x - this.startMouseX;
                const dy = TouchInput.y - this.startMouseY;

                // Accumulate shake power (total distance moved)
                this.shakePower += Math.abs(dx) + Math.abs(dy);

                if (nwWin && !isFullscreen) {
                    // Physically move the OS window
                    nwWin.moveTo(this.startWindowX + dx, this.startWindowY + dy);
                } else {
                    // Fallback for browser/fullscreen: Shake the game screen internally
                    $gameScreen.startShake(Math.abs(dx) + Math.abs(dy), 5, 6);
                }
            }

            // Release Drag
            if (TouchInput.isReleased()) {
                this.isDragging = false;
                if (nwWin && !isFullscreen) {
                    // Snap OS window back to original position when let go (gives a "jolt" feel)
                    nwWin.moveTo(this.startWindowX, this.startWindowY);
                }
            }

            // Check if threshold is met
            if (this.shakePower >= shakeThreshold) {
                $gameSwitches.setValue(wakeUpSwitchId, true);
                this.stop();
            }
        }
    };

    // Expose to global scope for Script calls
    window.WindowShakeWake = WindowShakeWake;

    // Hook into the main scene update to run our logic every frame
    const _SceneManager_updateMain = SceneManager.updateMain;
    SceneManager.updateMain = function() {
        _SceneManager_updateMain.call(this);
        WindowShakeWake.update();
    };

    // Disable normal player movement while the shake mechanic is active
    const _GamePlayer_canMove = Game_Player.prototype.canMove;
    Game_Player.prototype.canMove = function() {
        if (WindowShakeWake.isActive) return false;
        return _GamePlayer_canMove.call(this);
    };

    // Hide the mouse cursor slightly when active to make dragging feel more natural (optional)
    const _Graphics_printError = Graphics._paintError; // just to ensure Graphics exists
})();
