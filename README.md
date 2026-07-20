## Use this to shake and drag the game window around to "wake" up your character.


How to set up an Event:

1. Create your map and starting event:
    Make an event that runs automatically when the player falls asleep (or at the very beginning of the game). 
2. Start the mechanic:
    Inside this event, use a Script command with the following line:
    
   ``` javascript     
    WindowShakeWake.start(); 
3. Wait for the player to wake up:
    Right after that script call, create a Wait command or an event loop that waits until the switch you set in the plugin parameters turns ON. (For example, an If statement inside a Loop checking if the switch is ON, breaking the loop when it is).
4. Play the "Waking Up" animation/cutscene:
    Once the switch turns ON, proceed with your normal cutscene (fading the screen in, dialogue, etc.).

Important Notes:

- Windowed Mode: Moving the OS window only works when the game is played in Windowed Mode on desktop. If the player is in Fullscreen, the plugin will automatically detect this and shake the game screen internally instead, ensuring the puzzle is never broken.
- Mouse Capturing: When the player clicks and drags, the window will jump to follow the mouse. When they let go of the mouse button, the window will snap back to its original position. This creates a very satisfying "jolting" sensation as if they are struggling to wake up!
