
  // ----- High grass and daisies around the cloth, but not in front of the gates -----
  const rim = [];
  for (let i = 0; i < 230; i++) {
    const along = pick(12, 51) * (i % 2 ? 1 : -1), out = pick(47.6, 51.4) * (i % 4 < 2 ? 1 : -1);
    rim.push(i % 8 < 4 ? [along, 0, LOBBY_Z + out] : [out, 0, LOBBY_Z + along]);
  }
  const blade = new THREE.ConeGeometry(0.3, 1, 5, 5).translate(0, 0.5, 0), shades = [];
  for (let { position } = blade.attributes, i = 0; i < position.count; i++) {
    const y = position.getY(i);
    position.setX(i, position.getX(i) + 1.3 * y * y);
    shades.push(0.6 + 0.5 * y, 0.6 + 0.5 * y, 0.6 + 0.5 * y);
  }
  blade.setAttribute('color', new THREE.Float32BufferAttribute(shades, 3));
  blade.computeVertexNormals();
  instanced(blade, SMOOTH, rim, (o, color) => {
    o.scale.set(pick(0.8, 1.3), pick(2.2, 6.5), pick(0.8, 1.3));
    color.setHSL(pick(0.27, 0.33), 0.55, pick(0.36, 0.5));
  }).castShadow = true;
  const daisy = merge([[new THREE.CylinderGeometry(0.13, 0.17, 7, 7).translate(0, 3.5, 0), 0x4f9a3f], [new THREE.SphereGeometry(0.62, 14, 8).scale(1, 0.55, 1).translate(0, 7.1, 0), 0xf7c52e],
    ...around(11, a => [new THREE.SphereGeometry(0.75, 10, 6).scale(0.42, 0.13, 1).translate(0, 7, 1.25).rotateY(a), 0xffffff]),
    [new THREE.SphereGeometry(1, 8, 5).scale(0.35, 0.08, 1).rotateX(-0.5).translate(0, 2.2, 0.9), 0x5fae45]]);
  instanced(daisy, SMOOTH, [[-49.5, -30], [-48.6, 20], [-49.8, 44], [-30, 49.6], [-17, 48.9], [22, 49.5], [36, 48.8], [49.4, 33], [48.9, 17], [49.6, -19], [49, -40], [27, -49.4], [15, -48.8], [-24, -49.5], [-43, -48.9]]
    .map(([x, depth]) => [x, 0, LOBBY_Z - depth]), (o, color, i) => {
    o.scale.setScalar(0.75 + 0.45 * Math.abs(Math.sin(i * 2.1)));
    o.rotation.set(0.16 * Math.sin(i), i, 0.16 * Math.cos(i * 1.7));
  }).castShadow = true;

  // ----- Sugar cubes: a trail along every ribbon, and more in places that take some doing -----
  const cube = (x, top, depth) => {
    const [wx, wz] = plaza.spot(x, depth), mesh = box(0.42, 0.42, 0.42, sugarMat, wx, top + 0.7, wz, scene, 0.05);
    mesh.castShadow = false;
    cubes.push({ x: wx, y: top, z: wz, eaten: false, mesh });
  };
  for (const far of [25, 33, 37, 41, 45]) for (const [x, depth] of [[0, far], [far, 0], [0, -far], [-far, 0]]) cube(x, 0, depth);
  for (const spot of [
    [5, 0.28, -5], [8, 0.28, -3], [3, 0.28, -8], [11, 4.4, 5], [-11, 4.4, -2.5], [7, 8.6, 1.4], [-1.5, 8.6, 7], [-3.5, 12.8, 1.5], [1.5, 12.8, 3.5],   // the cake
    [-28, 4.4, 9.5], [-39.5, 5.6, 24.6], [-35.4, 2.1, 10.5], [-28.5, 8.24, 24.5], [-10.8, 1.85, 33],                                            // breakfast
    [27, 0, 12.5], [32.5, 1.72, 12.5], [35, 4.8, 14], [34.2, 8, 23.5], [31, 11.4, 23.5], [28.5, 2.25, 33], [22, 2.15, 33],                     // cheese and milk
    [21.4, 5, -27.2], [24.3, 10.2, -31], [25, 1.8, -13.5], [36, 2.4, -8], [40.5, 4.8, -13], [37, 7.2, -18.5], [34, 6.8, -40], [40, 6.8, -36],   // sweets
    [-26.5, 2.3, -22], [-31.8, 7.5, -29], [-13.7, 6.5, -40], [-37.5, 6.35, -11.5], [-38.5, 4.5, -38], [-33.2, 2.35, -41],                      // fruit and tea
    [56.2, 1.15, 62.6], [63.6, 1.15, 56.6], [60, 0.6, 55.5], [57.5, 0.6, 58.8], [64.6, 1.15, 61.6],                                                       // the bowl
  ]) cube(...spot);
}

