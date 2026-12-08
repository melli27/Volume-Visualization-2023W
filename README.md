<h1 align="center">Volume Visualization</h1>

<p align="center">
  Interactive GPU volume ray casting in the browser with three.js and d3.js<br>
  <sub>Vis1 Exercise · Felix Weilharter, Melanie Schiebel</sub>
</p>

<p align="center">
  <a href="https://melli27.github.io/Volume-Visualization-2023W/">
    <img src="https://img.shields.io/badge/▶%20Live%20Demo-Open%20in%20Browser-2ea44f?style=for-the-badge&logo=github" alt="Live Demo">
  </a>
</p>

<p align="center">
  <a href="https://melli27.github.io/Volume-Visualization-2023W/">
    <img src="docs/screenshot.png" alt="Screenshot of the volume visualization: lobster dataset rendered with alpha compositing next to the transfer function histogram" width="900">
  </a>
</p>

---

## How to Use

Load your own volume file through the GUI, or pick one of the preset datasets (beetle, head, lobster) from the dropdown.
Rotate the orbit camera around the bounding box using the left mouse button. Zoom using the scroll wheel.

Then choose a Compositing Mode to decide how the Data should be rendered.
There are 3 modes: Maximum Intensity Projection
* Maximum Intensity Projection
* First-Hit
* Alpha Compositing


When 'First-Hit' is chosen you can change the color of the Object by clicking on a rect above the histogram.
By sliding left or right, you can adjust the density, by dragging the circle up or down the intensity.

When 'Alpha Compositing' is chosen, you can use the bar to adjust the scale of the exponent. The lower you choose it,
the stronger low density sections get displayed. If its set high, high density areas are emphasized more.

## Framework Description

This framework uses three.js and d3.js for volume rendering and setting the appearance, respectively. 
The following files are provided: 
* **index.html**: contains the HTML content. Please enter your names! Otherwise, it does not need to be changed 
(but can be, if required). 
* **style.css**: CSS styles (can be adjusted, but does not need to be changed). 
* **three.js/build/three.js**: Contains the three.js library. **Do not modify!**
* **shaders**: Folder containing a dummy vertex and fragment shader. **Add your shaders to this folder!** 
* **js**: Folder containing all JavaScript files. **Add new classes as separate js-files in this folder!** 
    * **vis1.js**: Main script file. Needs to be modified. 
    * **shader.js**: Base shader class. Does not need to be modified. Derive your custom shader materials from this class!
    * **ShaderManager.js**: Example shader class demonstrating how to create and use a shader material 
    using external .essl files. Should not be used in the final submission.
    * **camera.js**: Simple orbit camera that moves nicely around our volumes. Does not need to be modified. 
    
Created 2021 by Manuela Waldner, Diana Schalko, amd Laura Luidolt based on the Vis1 Task 1 Qt framework 
initially created by Johanna Schmidt, Tobias Klein, and Laura Luidolt. 

## JavaScript

Javascript files should go to folder 'js' and end with '.js'. All new javascript files have to be included in index.html. 

Recommended IDE: Webstorm (free educational version available using TU Wien e-mail address)

*Important*: do not run index.html from the file system! Only execute it from inside WebStorm 
(by selecting a browser icon from the top right panel that appears when you open index.html) 
or from hosting the project within another web server. Opening index.html directly in the browser without a server
will result in an error when trying to load the the .essl shader files. 


## Shaders

.essl is the OpenGL ES shading language. Shader files should all be located in the folder 'shaders' and end with '.essl'.  

Recommended code editor: Visual Studio Code (free): https://code.visualstudio.com/

Install syntax highlighting for shading languages: https://marketplace.visualstudio.com/items?itemName=slevesque.shader

Enable syntax highlighting: open shader file --> in the bar on the bottom right, switch from plain text to GLSL.  
