class FBO {
    constructor(width, height, mesh) {
        this.scene = new THREE.Scene();
        this.scene.add(mesh);

        this.renderTarget = new THREE.WebGLRenderTarget
        (
            width, height,
            {
                minFilter: THREE.LinearFilter,
                magFilter: THREE.NearestFilter
            }
        );
    }

    renderFbo(renderer, camera){
        renderer.setRenderTarget(this.renderTarget);
        renderer.render(this.scene, camera);
        renderer.setRenderTarget(null);
    }
}
