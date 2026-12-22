// PRACTICA 5 Sara Piñas García
// Brazo articulado

var renderer, scene, camera;
var cameraControls;
var cameraTop;
var clock = new THREE.Clock();

// partes del brazo
var robot, base, brazo, antebrazo, mano, pinza;
var dedos = [];

//materiales Práctica5
var materiales = [];       
var teclas = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false
};

const VELOCIDAD_ROBOT = 180;

//practica4
var animando = false;
var tAnim = 0;
const DURACION = 10;

//texturas práctica 5
const TEX_SUELO_COLOR  = 'textures/DiamondPlate008C_1K-JPG_Color.jpg';
const TEX_SUELO_NORMAL = 'textures/DiamondPlate008C_1K-JPG_NormalGL.jpg';
const TEX_ORO_COLOR  = 'textures/Metal034_1K-JPG_Color.jpg';
const TEX_ORO_NORMAL = 'textures/Metal034_1K-JPG_NormalGL.jpg';
const TEX_PLATA_COLOR  = 'textures/Metal061B_1K-JPG_Color.jpg';
const TEX_PLATA_NORMAL = 'textures/Metal061B_1K-JPG_NormalGL.jpg';
const TEX_LADRILLO     = 'textures/PaintedBricks002_1K-JPG_Color.jpg';

//tamaños de las partes del robot que están fijas
const SUELO_ALTURA = 10;
const SALA_LADO = 1000;
const BASE_RADIO = 50;
const BASE_ALTURA = 15;
const EJE_RADIO = 20;
const EJE_ALTURA = 18;
const ESPARRAGO_ALTO = 120;
const ROTULA_RADIO = 20;
const DISCO_ALTURA = 6;
const NERVIO_ALTURA = 80;
const MANO_RADIO = 15;

// y posiciiiones relativas 
// Posiciones relativas en Y
const ejeY =0;
// Dividir entre dos porque está centrado en el origen y no en la base
const baseMeshY = BASE_ALTURA / 2 + SUELO_ALTURA / 2;
//Empieza justo encima de la base 
const brazoY = BASE_ALTURA / 2 + baseMeshY;
// porque el eje está tumbado mide el eje_radio
const esparragoY = (ejeY +EJE_RADIO) + ESPARRAGO_ALTO / 2;
const rotulaY = esparragoY +ESPARRAGO_ALTO / 2;
// P4: el antebrazo empieza justo en el centro de la rótula para que los giros se hagan sobre ella
const antebrazoY = rotulaY;
const discoY = DISCO_ALTURA / 2;
//encima del disco
const nervioY = NERVIO_ALTURA / 2 + DISCO_ALTURA;
// se centra en la punta de los nervios como la mano
const manoY =  DISCO_ALTURA +NERVIO_ALTURA;

//Práctica 4: movimiento
var effectController = {
    //Giro de la base sobre su eje vertical Y: barra deslizante [-180º..180] 
    giroBase: 0,
    //Giro del brazo sobre el eje Z de la pieza ‘eje’: barra deslizante [-45º..45º] 
    giroBrazo: 0,
    //Giro del antebrazo sobre el eje Y de la pieza ‘rotula’: barra deslizante [-180º..180º] 
    giroAntebrazoY: 0,
    //Giro del antebrazo sobre el eje Z de la pieza ‘rotula’: barra deslizante [-90º..90] 
    giroAntebrazoZ: 0,
    //Rotación de la pinza sobre el eje Z de la mano: barra deslizante [-40º..220º]
    giroPinza: 0,
    //Apertura/Cierre de la pinza sobre el eje Z de la mano: barra deslizante [0..15] 
    aperturaPinza: 10,
    //Checkbox para cambio de alámbrico a sólido 
    alambrico: false,
    //Botón de función que arranque una animación del robot 
    animar: function () {animando = true;tAnim = 0;}
};

init();
loadScene();
render();

//init

function init()
{
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(new THREE.Color(0xFFFFFF));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.getElementById('container').appendChild(renderer.domElement);
    scene = new THREE.Scene();

    var aspectRatio = window.innerWidth / window.innerHeight;

    //camara que se mueve dentro de la habitación
    camera = new THREE.PerspectiveCamera(50, aspectRatio, 0.1, 5000);
    camera.position.set(300, 250, 300);

    //camara que se ve desde arriba para el mapa
    cameraTop = new THREE.OrthographicCamera(-500, 500, 500, -500, 1, 1000);
    cameraTop.position.set(0, 900, 0);
    cameraTop.lookAt(0, 0, 0);
    cameraTop.up.set(0, 0, -1);
    cameraTop.updateProjectionMatrix();

    cameraControls = new THREE.OrbitControls(camera, renderer.domElement);
    cameraControls.enableKeys = false;
    cameraControls.target.set(0, 150, 0);
    cameraControls.maxDistance = 450;
    cameraControls.maxPolarAngle = Math.PI / 2 - 0.05;
    cameraControls.update();

    window.addEventListener('keydown', function (event) {
        if (event.code in teclas) {
            event.preventDefault();
            teclas[event.code] = true;
        }
    });

    window.addEventListener('keyup', function (event) {
        if (event.code in teclas) {
            event.preventDefault();
            teclas[event.code] = false;
        }
    });

    window.addEventListener('blur', function () {
        Object.keys(teclas).forEach(function (tecla) {
            teclas[tecla] = false;
        });
    });

    // Practica 5: Añadir al menos una luz ambiental, una direccional y otra focal
    // ambiental
    scene.add(new THREE.AmbientLight(0x666666));

    // direccional
    var luzDir = new THREE.DirectionalLight(0xffffff, 0.6);
    luzDir.position.set(-300, 700, 300);
    luzDir.castShadow = true;
    luzDir.shadow.mapSize.set(2048, 2048);
    luzDir.shadow.camera.left = -400;
    luzDir.shadow.camera.right = 400;
    luzDir.shadow.camera.top = 400;
    luzDir.shadow.camera.bottom = -400;
    luzDir.shadow.camera.near = 100;
    luzDir.shadow.camera.far = 1500;
    scene.add(luzDir);

    // focal
    var luzFocal = new THREE.SpotLight(0xffffff, 0.9);
    luzFocal.position.set(300, 700, 200);
    luzFocal.target.position.set(0, 100, 0);
    scene.add(luzFocal.target);
    luzFocal.angle = Math.PI / 4;
    luzFocal.penumbra = 0.3;
    luzFocal.castShadow = true;
    luzFocal.shadow.mapSize.set(2048, 2048);
    luzFocal.shadow.camera.near = 100;
    luzFocal.shadow.camera.far = 1500;
    luzFocal.shadow.camera.fov = 60;
    scene.add(luzFocal);

    // Practica 4:  interfaz 
    var gui = new lil.GUI({ title: 'Control del robot' });
    gui.add(effectController, 'giroBase', -180, 180, 1).name('Giro base (Y)').listen();
    gui.add(effectController, 'giroBrazo', -45, 45, 1).name('Giro brazo (Z)').listen();
    gui.add(effectController, 'giroAntebrazoY', -180, 180, 1).name('Giro antebrazo (Y)').listen();
    gui.add(effectController, 'giroAntebrazoZ', -90, 90, 1).name('Giro antebrazo (Z)').listen();
    gui.add(effectController, 'giroPinza', -40, 220, 1).name('Rotación pinza (Z)').listen();
    gui.add(effectController, 'aperturaPinza', 0, 15, 0.1).name('Apertura pinza').listen();
    gui.add(effectController, 'alambrico').name('Alámbrico').onChange(function (valor) {
        materiales.forEach(function (m) { m.wireframe = valor; });
    });
    gui.add(effectController, 'animar').name('Animación');

}

//loadScene

function loadScene()
{
    
    //Practica 5 texturas
    var cargartext = new THREE.TextureLoader();
    var texORO = cargartext.load(TEX_ORO_COLOR);
    var texORONormal = cargartext.load(TEX_ORO_NORMAL);
    var texPLATA = cargartext.load(TEX_PLATA_COLOR);
    var texPLATANormal = cargartext.load(TEX_PLATA_NORMAL);
    var texLadrillo = cargartext.load(TEX_LADRILLO);
    var texSuelo = cargartext.load(TEX_SUELO_COLOR);
    var texSueloNormal = cargartext.load(TEX_SUELO_NORMAL);
    var texSalaPared = cargartext.load(TEX_LADRILLO);
    var texSalaTecho = cargartext.load(TEX_ORO_COLOR);
    var texSalaSuelo = cargartext.load(TEX_SUELO_COLOR);

    //2*2
    texSuelo.repeat.set(4, 4);
    texSueloNormal.repeat.set(4, 4);
    texSalaPared.repeat.set(2, 2);
    texSalaTecho.repeat.set(2, 2);
    texSalaSuelo.repeat.set(2, 2);

    [texORO, texORONormal, texPLATA, texPLATANormal, texLadrillo, texSuelo, texSueloNormal,texSalaPared,
         texSalaTecho, texSalaSuelo].forEach(function (t) {t.wrapS = t.wrapT = THREE.RepeatWrapping;});
    if (THREE.SRGBColorSpace) {
        [texORO, texLadrillo, texPLATA, texSuelo, texSalaPared, texSalaTecho, texSalaSuelo].forEach(function (t) {
            t.colorSpace = THREE.SRGBColorSpace;});}

    // Para el mapa de entorno y que la rotula lo muestre
    var texEntorno = new THREE.CubeTextureLoader().load([
        TEX_LADRILLO, TEX_LADRILLO, //paredes
        TEX_ORO_COLOR, TEX_SUELO_COLOR, // techo y suelo
        TEX_LADRILLO, TEX_LADRILLO]) ; //paredes
        if (THREE.SRGBColorSpace) texEntorno.colorSpace = THREE.SRGBColorSpace;

    // Material: Cambiar los materiales de las piezas para que algunas texturas sean mate (Lambert) y otras brillantes (Phong).  
    // Phong
    var matOroPhong = new THREE.MeshPhongMaterial({ map: texORO, normalMap: texORONormal, specular: 0xffffff, shininess: 60, side: THREE.DoubleSide });
    var matPlataPhong = new THREE.MeshPhongMaterial({ map: texPLATA, specular: 0xffffff, shininess: 80, side: THREE.DoubleSide });
    // Añadir texturas a las piezas del robot. Necesariamente la rótula debe reflejar un mapa de entorno.  
    var matRotula = new THREE.MeshPhongMaterial({ color: 0xffffff, envMap: texEntorno, specular: 0xffffff, shininess: 50, side: THREE.DoubleSide });
    // Lambert
    var matLadrillo = new THREE.MeshLambertMaterial({ map: texLadrillo, side: THREE.DoubleSide });
    var matMetalMate = new THREE.MeshLambertMaterial({ map: texORO, side: THREE.DoubleSide });
    var matSuelo = new THREE.MeshPhongMaterial({ map: texSuelo, normalMap: texSueloNormal, specular: 0x888888, shininess: 40 });

    materiales = [matOroPhong, matPlataPhong, matRotula, matLadrillo, matMetalMate];

    //para la habitación
    var matPared = new THREE.MeshBasicMaterial({ map: texSalaPared, side: THREE.BackSide });
    var matTecho = new THREE.MeshBasicMaterial({ map: texSalaTecho, side: THREE.BackSide });
    var matSalaSuelo = new THREE.MeshBasicMaterial({ map: texSalaSuelo, side: THREE.BackSide });
    var habitacion = new THREE.Mesh(
        new THREE.BoxGeometry(SALA_LADO, SALA_LADO, SALA_LADO),
        [matPared, matPared, matTecho, matSalaSuelo, matPared, matPared]
    );
    habitacion.position.y = SALA_LADO / 2;
    scene.add(habitacion);

    // suelo
    var suelo = new THREE.Mesh(new THREE.PlaneGeometry(SALA_LADO, SALA_LADO, 10, 10), matSuelo);
    suelo.rotation.x = -Math.PI / 2;
    suelo.position.y = SUELO_ALTURA / 2;
    suelo.receiveShadow = true;
    scene.add(suelo);

    // Robot y sus partes, practicas2,3,4,5
    robot = new THREE.Group(); 
    scene.add(robot);

    //Base
    base = new THREE.Group();
    base.position.y = ejeY;
    robot.add(base);
    var baseMesh = new THREE.Mesh(new THREE.CylinderGeometry(BASE_RADIO, BASE_RADIO, BASE_ALTURA, 32), matPlataPhong);
    baseMesh.position.y = baseMeshY;
    base.add(baseMesh);

    //Brazo
    brazo = new THREE.Group();
    brazo.position.y = brazoY;
    base.add(brazo);

    var eje = new THREE.Mesh(new THREE.CylinderGeometry(EJE_RADIO, EJE_RADIO, EJE_ALTURA, 32), matPlataPhong);
    eje.rotation.x = Math.PI / 2;
    brazo.add(eje);

    var esparrago = new THREE.Mesh(new THREE.BoxGeometry(18, ESPARRAGO_ALTO, 12), matPlataPhong);
    esparrago.position.y = esparragoY;
    brazo.add(esparrago);

    var rotula = new THREE.Mesh(new THREE.SphereGeometry(ROTULA_RADIO, 32, 16), matRotula);
    rotula.position.y = rotulaY;
    brazo.add(rotula);

    //Antebrazo 
    antebrazo = new THREE.Group();
    antebrazo.position.y = antebrazoY;
    brazo.add(antebrazo);

    var disco = new THREE.Mesh(new THREE.CylinderGeometry(22, 22, DISCO_ALTURA, 32), matOroPhong);
    disco.position.y = discoY;
    antebrazo.add(disco);

    //nervios
    var nervioGeometry = new THREE.CylinderGeometry(4, 4, NERVIO_ALTURA, 16);
    [[10, 10], [-10, 10], [10, -10], [-10, -10]].forEach(function (p) {
        var nervio = new THREE.Mesh(nervioGeometry, matOroPhong);
        nervio.position.set(p[0], nervioY, p[1]);
        antebrazo.add(nervio);
    });
    
    //mano
    mano = new THREE.Group();
    mano.position.y = manoY;
    antebrazo.add(mano);

    var manoMesh = new THREE.Mesh(new THREE.CylinderGeometry(MANO_RADIO, MANO_RADIO, 40, 32), matMetalMate);
    manoMesh.rotation.z = Math.PI / 2;
    mano.add(manoMesh);

    // Pinza
    pinza = new THREE.Group();
    mano.add(pinza);

    // Geometría del dedo: caja + trapezoide hecho a mano (con uv para poder texturizarlo)
    var cajaGeometria = new THREE.BoxGeometry(4, 20, 19);

    var trapezoides = new THREE.BufferGeometry();
    trapezoides.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
        // parte ancha
        -2, 20, -9.5,
         2, 20, -9.5,
         2, 20,  9.5,
        -2, 20,  9.5,
        //parte estrecha pinza, x,y, z
        -1, 39, -5,
         1, 39, -5,
         1, 39,  5,
        -1, 39,  5
    ]), 3));
    trapezoides.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([
        0, 0,  1, 0,  1, 1,  0, 1,
        0, 0,  1, 0,  1, 1,  0, 1
    ]), 2));
    trapezoides.setIndex(new THREE.BufferAttribute(new Uint16Array([
        0, 1, 5,   0, 5, 4,
        1, 2, 6,   1, 6, 5,
        2, 3, 7,   2, 7, 6,
        3, 0, 4,   3, 4, 7,
        //
        0, 3, 2,   0, 2, 1,
        //
        4, 5, 6,   4, 6, 7
    ]), 1));
    trapezoides.computeVertexNormals();

    //dedo1 y dedo2
    for (var i = 0; i < 2; i++)
    {
        var dedo = new THREE.Group();
        var caja = new THREE.Mesh(cajaGeometria, matPlataPhong);
        caja.position.y = 10;
        dedo.add(caja);
        dedo.add(new THREE.Mesh(trapezoides, matPlataPhong));
        dedo.rotation.set(Math.PI / 2, 0, 0);
        pinza.add(dedo);
        dedos.push(dedo);
    }
    // para la sombra práctica 5
    robot.traverse(function (obj) {
        if (obj.isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
        }
    });
}


function updateAspectRatio()
{
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
}


function update()
{
    var controlador = effectController;
    var rad = THREE.MathUtils.degToRad;
    var delta = clock.getDelta();

    if (teclas.ArrowUp) {
        robot.position.z -= VELOCIDAD_ROBOT * delta;
    }

    if (teclas.ArrowDown) {
        robot.position.z += VELOCIDAD_ROBOT * delta;
    }

    if (teclas.ArrowLeft) {
        robot.position.x -= VELOCIDAD_ROBOT * delta;
    }

    if (teclas.ArrowRight) {
        robot.position.x += VELOCIDAD_ROBOT * delta;
    }

    //practica4 animacion
    if (animando)
    {
        tAnim += delta;
        var a = 2 * Math.PI * tAnim / DURACION;
        controlador.giroBase = 90 * Math.sin(a);
        controlador.giroBrazo = 30 * Math.sin(2 * a);
        controlador.giroAntebrazoY = -120 * Math.sin(a);
        controlador.giroAntebrazoZ = 60 * Math.sin(a);
        controlador.giroPinza = 90 - 90 * Math.cos(a);     
        controlador.aperturaPinza = 10 + 5 * Math.sin(2 * a);  

        if (tAnim >= DURACION)
        {   animando = false;
            controlador.giroBase = 0;
            controlador.giroBrazo = 0;
            controlador.giroAntebrazoY = 0;
            controlador.giroAntebrazoZ = 0;
            controlador.giroPinza = 0;
            controlador.aperturaPinza = 10;
        }
    }

    //de interfaz a grafo deg to rad
    base.rotation.y = rad(controlador.giroBase);
    brazo.rotation.z = rad(controlador.giroBrazo);
    antebrazo.rotation.y = rad(controlador.giroAntebrazoY);
    antebrazo.rotation.z = rad(controlador.giroAntebrazoZ);
    pinza.rotation.x = -rad(controlador.giroPinza);
    // en 0 se tocan
    dedos[0].position.x = 2 + controlador.aperturaPinza;
    dedos[1].position.x = -(2 + controlador.aperturaPinza);
    cameraControls.update();
}

function render()
{
    requestAnimationFrame(render);
    update();
    renderer.autoClear = false;

    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, window.innerWidth, window.innerHeight);
    renderer.setClearColor(new THREE.Color(0xFFFFFF));
    renderer.clear();
    renderer.render(scene, camera);

    var ds = Math.min(window.innerHeight, window.innerWidth) / 4;
    var x = 0;
    var y = window.innerHeight - ds;
    renderer.setViewport(x, y, ds, ds);
    renderer.setScissor(x, y, ds, ds);
    renderer.setScissorTest(true);
    renderer.setClearColor(new THREE.Color(0xdddddd));
    renderer.clear();
    renderer.render(scene, cameraTop);
    renderer.setScissorTest(false);
}
