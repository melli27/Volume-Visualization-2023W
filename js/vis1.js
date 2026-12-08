/**
 * Vis 1 Task 1 Framework
 * Copyright (C) TU Wien
 *   Institute of Visual Computing and Human-Centered Technology
 *   Research Unit of Computer Graphics
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are not permitted.
 *
 * Main script for Vis1 exercise. Loads the volume, initializes the scene, and contains the paint function.
 *
 * @author Manuela Waldner
 * @author Laura Luidolt
 * @author Diana Schalko
 */
let renderer, camera, scene, orbitCamera, raycastingCamera;
let canvasWidth, canvasHeight = 0;
let container = null;
let volume = null;
let fileInput = null;

let frontFaceShader = null;
let backFaceShader = null;
let mainShader = null;
let fbo = 0;
let frontFaceFbo = null;
let backFaceFbo = null;
let texture = null;
let isoValue = 0.3;
let mode = 0;

let histogram = null;
let surfaceColor = [1.0, 1.0, 1.0];
let minDensity = Infinity;
let maxDensity = -Infinity;
let acExponent = 1.8;

/**
 * Load all data and initialize UI here.
 */
function init() {
    // volume viewer
    container = document.getElementById("viewContainer");
    canvasWidth = window.innerWidth * 0.65;
    // fill the remaining height below the controls so the page doesn't scroll vertically
    // (minus 10px container padding, 8px body margin and a little slack)
    const availableHeight = window.innerHeight - container.getBoundingClientRect().top - 22;
    canvasHeight = Math.max(300, availableHeight);

    // WebGL renderer
    renderer = new THREE.WebGLRenderer();
    renderer.setSize(canvasWidth, canvasHeight);
    container.appendChild(renderer.domElement);

    // read and parse volume file
    fileInput = document.getElementById("upload");
    fileInput.addEventListener('change', readFile);

    // load one of the preset datasets from the assets folder
    document.getElementById("presetSelect").addEventListener('change', function () {
        if (!this.value) return;
        fileInput.value = "";
        loadPreset(this.value);
    });

    // add event listener for compositing mode
    document.getElementById('mip')
        .addEventListener('change', function () {
            mode = 0;
            toggleExponentSlider(false);
            requestAnimationFrame(paint);
            console.log("selected compositing mode: MIP, Value of mode: " + mode);
        });

    document.getElementById('first hit')
        .addEventListener('change', function () {
            mode = 1;
            toggleExponentSlider(false);
            requestAnimationFrame(paint);
            console.log("selected compositing mode: Fist-Hit, Value of mode: " + mode);
        });
    document.getElementById('alphaComp')
        .addEventListener('change', function () {
            mode = 2;
            toggleExponentSlider(this.checked);
            requestAnimationFrame(paint);
            console.log("selected compositing mode: Alpha Compositing, Value of mode: " + mode);
        });

    function toggleExponentSlider(isAlphaCompositing) {
        const sliderContainer = document.getElementById('exponentSliderContainer');
        if (isAlphaCompositing) {
            sliderContainer.style.display = 'block';
        } else {
            sliderContainer.style.display = 'none';
        }
    }

    // create shaders
    frontFaceShader = new FirstShader();
    backFaceShader = new FirstShader();
    mainShader = new SecondShader();

    // create histogram
    histogram = new Histogram(d3.select("#tfContainer"), isoValue);

}

function updateExponent(value) {
    document.getElementById('exponentSliderValue').textContent = value;

    console.log('Exponent:', value);
    acExponent = parseFloat(value);
    console.log("Test");
    requestAnimationFrame(paint);
}

function minMaxDensity(){
    volume.voxels.forEach(density => {
        if (density < minDensity) minDensity = density;
        if (density > maxDensity) maxDensity = density;
    });
    console.log("min Density:"+minDensity);
    console.log("max Density:"+maxDensity);
}

/**
 * Handles the file reader. No need to change anything here.
 */
function readFile() {
    let reader = new FileReader();
    reader.onloadend = function () {
        console.log("data loaded: ");

        let data = new Uint16Array(reader.result);
        volume = new Volume(data);

        resetVis();
        minMaxDensity();
    };
    reader.readAsArrayBuffer(fileInput.files[0]);
    document.getElementById("presetSelect").selectedIndex = 0;
}

/**
 * Loads a preset volume file from the given URL.
 */
async function loadPreset(url) {
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(response.status + " " + response.statusText);
        const buffer = await response.arrayBuffer();
        console.log("preset loaded: " + url);

        volume = new Volume(new Uint16Array(buffer));

        resetVis();
        minMaxDensity();
    } catch (e) {
        console.error("Could not load preset " + url + ": " + e);
        alert("Could not load preset dataset. Make sure the page is served from a local web server.");
    }
}

/**
 * Construct the THREE.js scene and update histogram when a new volume is loaded by the user.
 *
 * Currently renders the bounding box of the volume.
 */
async function resetVis() {
    // create new empty scene and perspective camera
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, canvasWidth / canvasHeight, 0.1, 1000);

    // create bounding box
    const boundingBox = new THREE.BoxGeometry(volume.width, volume.height, volume.depth);

    // create front face material & fbo
    await frontFaceShader.load();
    const frontMaterial = frontFaceShader.material;
    frontMaterial.side = THREE.FrontSide;
    const frontSideMesh = new THREE.Mesh(boundingBox, frontMaterial);
    frontFaceFbo = new FBO(window.innerWidth, window.innerHeight, frontSideMesh, camera, renderer);

    // create back face material & fbo
    await backFaceShader.load();
    const backMaterial = backFaceShader.material;
    backMaterial.side = THREE.BackSide;
    const backSideMesh = new THREE.Mesh(boundingBox, backMaterial);
    backFaceFbo = new FBO(window.innerWidth, window.innerHeight, backSideMesh, camera, renderer);

    // create a texture for volume
    texture = new THREE.Data3DTexture(volume.voxels, volume.width, volume.height, volume.depth)
    texture.format = THREE.RedFormat;
    texture.type = THREE.FloatType;
    texture.needsUpdate = true;
    texture.minFilter = texture.magFilter = THREE.LinearFilter;
    texture.unpackAlignment = 1;

    mainShader.material.side = THREE.DoubleSide;
    mainShader.setUniform("Volume", texture);
    await mainShader.load();

    // create plane and camera for raycasting
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(window.innerWidth, window.innerHeight, 1, 1), mainShader.material);
    raycastingCamera = new THREE.PerspectiveCamera(75, canvasWidth / canvasHeight, 0.1, 1000);
    raycastingCamera.lookAt(plane.position);
    raycastingCamera.position.z = 1000;

    scene.add(plane);

    // set histogram
    histogram.updateHistogram(volume.voxels);

    // our camera orbits around an object centered at (0,0,0)
    orbitCamera = new OrbitCamera(camera, new THREE.Vector3(0, 0, 0), 2 * volume.max, renderer.domElement);

    // init paint loop
    requestAnimationFrame(paint);
}

/**
 * Render the scene and update all necessary shader information.
 */
function paint() {
    if (volume) {

        orbitCamera.update();

        frontFaceFbo.renderFbo(renderer, camera);
        backFaceFbo.renderFbo(renderer, camera);

        mainShader.setUniform("RayStart", frontFaceFbo.renderTarget.texture);
        mainShader.setUniform("RayStop", backFaceFbo.renderTarget.texture);
        mainShader.setUniform("samplingRate", 0.01);
        mainShader.setUniform("isoValue", histogram.density);
        mainShader.setUniform("intensity", histogram.intensity);
        mainShader.setUniform("mode", mode);
        mainShader.setUniform("surfaceColor", surfaceColor);
        mainShader.setUniform("minDensity", minDensity);
        mainShader.setUniform("maxDensity", maxDensity);
        mainShader.setUniform("scale", acExponent);

        renderer.render(scene, raycastingCamera);
    }
}
