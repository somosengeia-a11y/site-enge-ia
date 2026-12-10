import { sectors } from './ambientes-3d-setores.js';

export function buildSector(root, key, kit) {
  const { THREE, box, cylinder, beam, buildStructure, makeMechanic, markAsset, registerStaff } = kit;
  const sector = sectors[key];
  const indoor = key === 'law' || key === 'hospital';
  const hospital = key === 'hospital';
  const span = hospital ? 69 : 35;
  const floorColor = indoor ? '#7c9aa3' : key === 'mine' ? '#876744' : '#8c8272';
  const steel = '#344b59';
  const white = '#d6e6e9';
  const accent = sector.accent;
    if (indoor) {
    box(root, [span, 3.6, .26], '#708c97', [0,1.8,-13.45]);
    box(root, [.23, 3.6, 27], '#688693', [-span / 2 + .08,1.8,0]);
    for (let x = -span / 2 + 2.5; x < span / 2 - 1; x += 5) {
      box(root, [3.6, 1.14, .09], '#a8c9d7', [x,2.19,-13.25], { metalness:.15, roughness:.24 });
      for (const dx of [-1.2,0,1.2]) box(root,[.05,1.15,.07],'#54717f',[x+dx,2.19,-13.18]);
    }
  }
  box(root, [span, .34, 27], floorColor, [0, -.24, 0]);
  box(root, [span, .025, 2.1], '#445765', [0, -.05, 0]);
  for (const lane of hospital ? [-17.2, 0, 17.2] : [0]) {
    box(root, [1.85, .025, 27], '#445765', [lane, -.05, 0]);
    if (indoor) for (const side of [-1, 1]) box(root,[.09,.025,26.6],accent,[lane+side*.77,-.025,0]);
  }
  if (!indoor) for (let x = -15; x <= 15; x += 2) box(root, [1, .018, .08], '#dcc47c', [x, -.028, 0]);
  if (key === 'mine') {
    for (let i = 0; i < 4; i++) {
      box(root, [35 - i * 3, .8, 2.4 - i * .35], ['#896845','#957552','#9e805d','#ac8963'][i], [0, .34 + .72 * i, -12.6 - i * .25]);
    }
  }

  if (key === 'mine') {
    for (const side of [-1,1]) {
      for (let j=0;j<12;j++) {
        const z=-11.7+j*2.05;
        const x=side*(16.25+.17*Math.sin(j*2));
        box(root,[1.08,.43+(j%4)*.15,1.52],'#997656',[x,.24,z]).rotation.y=j*.43;
      }
    }
    for (let i=0;i<6;i++) {
      const x=-13+i*5.2;
      box(root,[1.44,.32,1.45],'#7a624c',[x,.12,-11.56]);
    }
  }
  if (key === 'build') {
    for (const z of [-12.5,12.5]) {
      for (let i=0;i<14;i++) {
        const x=-16.25+i*2.5;
        if (z>0 && Math.abs(x)<2) continue;
        box(root,[.095,1.73,.092],'#6c777a',[x,.87,z]);
        box(root,[2.37,1.38,.052],i%2?'#829498':'#95a7a5',[x+.95,.83,z], {transparent:true,opacity:.65,depthWrite:false});
        box(root,[2.38,.075,.075],'#566d73',[x+.94,1.59,z]);
      }
    }
  }
  function table(parent, x, z, w = 2.6, d = .9) {
    box(parent, [w, .11, d], '#b8946b', [x, .84, z]);
    for (const side of [-1, 1]) box(parent, [.13, .81, d * .78], steel, [x + side * (w / 2 - .14), .4, z]);
  }
  function desk(parent, x, z) {
    table(parent, x, z, 1.75);
    box(parent, [.51, .32, .055], '#19374b', [x, 1.12, z - .15]);
    box(parent, [.44, .26, .015], '#52909e', [x, 1.12, z - .118], {emissive:'#376f8b',emissiveIntensity:.42});
    for (let row=0; row<3; row++) box(parent,[.27,.011,.012],'#a9dce4',[x-.026,1.18-row*.06,z-.106]);
    box(parent, [.40,.031,.15], '#344552', [x,.92,z+.18]);
    box(parent, [.08,.032,.12], '#344552', [x+.3,.92,z+.18]);
    box(parent, [.32,.42,.46], '#344552', [x+.57,.218,z-.13]);
    box(parent, [.21,.011,.24], '#f1eee1', [x-.56,.912,z+.12]).rotation.y=.15;
    box(parent, [.22, .06, .15], steel, [x, .92, z - .15]);
    box(parent, [.44, .46, .45], '#426275', [x, .24, z + .62]);
    box(parent, [.44, .55, .08], '#426275', [x, .61, z + .85]);
  }
  function shelves(parent, x, z) {
    for (const dx of [-1.1, 1.1]) box(parent, [.1, 2.35, .66], steel, [x + dx, 1.16, z]);
    for (const y of [.22, .93, 1.64]) {
      box(parent, [2.2, .12, .65], steel, [x, y, z]);
      for (let i = -2; i <= 2; i++) box(parent, [.32, .42, .45], i % 2 ? white : accent, [x + i * .39, y + .25, z]);
    }
  }
  function wheels(parent, x, z, span, radius) {
    for (const side of [-1, 1]) for (const dz of [-span, span]) {
      cylinder(parent, radius, radius, .4, '#222a30', [x + side * 1.26, radius, z + dz], [0, 0, Math.PI / 2]);
      cylinder(parent, radius * .51, radius * .51, .43, '#a6aeb0', [x + side * 1.28, radius, z + dz], [0, 0, Math.PI / 2]);
    }
  }
  function truck(parent, x, z) {
    wheels(parent, x, z, 1.45, .71);
    box(parent, [2.37, .51, 4.7], steel, [x, .83, z]);
    box(parent, [1.9, 1.2, 1.16], '#dfaf4e', [x, 1.67, z + 1.62]);
    box(parent, [1.45, .51, .06], '#385966', [x, 1.86, z + 2.23]);
    box(parent, [2.49, .3, 2.7], '#bd8640', [x, 1.39, z - .62]);
    for (const side of [-1, 1]) box(parent, [.18, .75, 2.7], '#bd8640', [x + side * 1.19, 1.75, z - .62]);
  }
  function bed(parent, x, z) {
    box(parent, [1.11, .44, 2.25], '#77939e', [x, .47, z]);
    box(parent, [1.05, .23, 2.18], white, [x, .79, z]);
    box(parent, [1.06, .055, 1.22], '#7ec7c7', [x, .93, z + .40]);
    box(parent, [.67, .11, .46], '#f3f5ed', [x, .95, z - .72]);
    box(parent, [.43, .32, .08], '#25465c', [x + .83, 1.38, z - .8]);
    box(parent, [.08, 1.3, .08], steel, [x + .83, .65, z - .8]);
  }
  function medicalScreen(parent,x,y,z) {
    box(parent,[.72,.47,.11],'#243b4b',[x,y,z]);
    box(parent,[.63,.37,.02],'#1d5a61',[x,y,z+.064],{emissive:'#174e57',emissiveIntensity:.52});
    beam(parent,[x-.22,y,z+.08],[x-.07,y,z+.08],'#a6e8ba',.022);
    beam(parent,[x-.07,y,z+.08],[x+.035,y+.126,z+.08],'#a6e8ba',.022);
    beam(parent,[x+.035,y+.126,z+.08],[x+.13,y-.08,z+.08],'#a6e8ba',.022);
    beam(parent,[x+.13,y-.08,z+.08],[x+.23,y,z+.08],'#a6e8ba',.022);
  }

  function ambulance(parent,x,z) {
    const body = new THREE.Group();
    body.position.set(x,0,z);
    parent.add(body);
    for (const dx of [-.94,.94]) for (const dz of [-1.54,1.46]) {
      cylinder(body,.38,.38,.25,'#283039',[dx,.39,dz],[0,0,Math.PI/2],{segments:18});
      cylinder(body,.21,.21,.269,'#abb5bd',[dx,.39,dz],[0,0,Math.PI/2],{segments:14});
    }
    box(body,[1.91,.25,5.16],'#465462',[0,.51,0]);
    box(body,[1.94,1.54,3.09],'#f1f3ea',[0,1.36,-.86]);
    box(body,[1.79,1.16,1.63],'#e6eceb',[0,1.15,1.50]);
    box(body,[1.72,.27,.64],'#e6eceb',[0,.85,2.45]);
    box(body,[1.43,.48,.055],'#416474',[0,1.53,2.27]).rotation.x=-.16;
    box(body,[1.67,.36,.045],'#253845',[0,.63,2.76]);
    for (const side of [-1,1]) {
      box(body,[.035,.26,3.02],'#b84a52',[side*.985,1.10,-.86]);
      box(body,[.035,.46,.83],'#365463',[side*.904,1.47,1.55]);
      box(body,[.037,.49,1.1],'#537381',[side*.982,1.67,-.61]);
      box(body,[.13,.18,.26],'#283d4a',[side*1.03,1.45,1.79]);
      box(body,[.29,.16,.048],'#e7eed0',[side*.67,.87,2.78],{emissive:'#b7d0c2',emissiveIntensity:.27});
      box(body,[.23,.11,.29],side<0?'#c24d55':'#4e91d2',[side*.57,2.19,.14],{emissive:side<0?'#b7404e':'#376cab',emissiveIntensity:.42});
      box(body,[.39,.58,.042],'#355665',[side*.49,1.64,-2.43]);
    }
    box(body,[.032,1.39,.047],'#84969b',[0,1.33,-2.435]);
  }
  const props = {
    emergency(g) {
      table(g,0,1.65,3.1,.79);
      medicalScreen(g,-.72,1.13,1.6);
      medicalScreen(g,.72,1.13,1.6);
      for (const x of [-4.1,0,4.05]) {
        bed(g,x,-1.2);
        box(g,[.077,1.73,2.52],'#8ab4b7',[x+1.40,.98,-1.53],{transparent:true,opacity:.52,depthWrite:false});
        box(g,[.10,1.87,.10],steel,[x+1.4,.94,-.23]);
      }
    },
    surgery(g) {
      box(g,[9.5,.039,5.7],'#568e8e',[-1,.016,-.25]);
      for (const x of [-2.85,1.50]) {
        box(g,[.66,.29,.81],'#637c83',[x,.18,-.18]);
        box(g,[.38,.70,.46],white,[x,.61,-.18]);
        box(g,[.79,.17,2.34],'#70a3a6',[x,1.01,-.18]);
        box(g,[.55,.07,.43],'#9bc8c6',[x,1.125,-1.05]);
        beam(g,[x+1.12,.1,-1.3],[x+1.12,2.9,-1.3],steel,.11);
        beam(g,[x+1.12,2.9,-1.3],[x,2.9,-.26],white,.12);
        cylinder(g,.51,.46,.15,white,[x,2.77,-.26],[0,0,0],{segments:20});
        cylinder(g,.37,.38,.032,'#e2f4ee',[x,2.67,-.26],[0,0,0],{segments:20,emissive:'#ccebe0',emissiveIntensity:.65});
        medicalScreen(g,x+.88,1.48,-1.03);
        trolley(g,x-.94,1.56,'#9dbabd');
      }
      bed(g,4.85,.6);
    },
    sterile(g) {
      for (const x of [-4.15,-2.19]) {
        box(g,[1.63,1.96,1.16],'#a6b9bd',[x,.98,-2]);
        cylinder(g,.48,.48,.08,'#496976',[x,1.10,-1.386],[Math.PI/2,0,0],{segments:22});
        cylinder(g,.37,.37,.10,'#b8d4d8',[x,1.10,-1.35],[Math.PI/2,0,0],{segments:22});
        box(g,[.51,.126,.046],'#2d6b78',[x,1.65,-1.396]);
      }
      table(g,.9,-.33,2.63,1.1);
      for (const x of [.2,.87,1.54]) box(g,[.39,.14,.46],'#c6dddf',[x,.97,-.32]);
      shelves(g,4,-2.45);
      trolley(g,3.1,1.15,'#8fafb1');
    },
    ambulance(g) {
      box(g,[13.8,.045,7.45],'#687782',[0,.012,-.35]);
      for (const x of [-5.8,0,5.8]) box(g,[.074,.022,6.35],'#e2d387',[x,.054,-.26]);
      ambulance(g,-2.8,-.1);
      ambulance(g,2.8,-.1);
      for (const x of [-6.8,6.8]) {
        for (const z of [-3.85,2.63]) box(g,[.18,3.25,.18],'#506e7e',[x,1.62,z]);
        beam(g,[x,3.27,-3.85],[x,3.27,2.63],'#64899a',.16);
      }
      for (const z of [-3.85,-2.23,-.61,1.01,2.63]) beam(g,[-6.8,3.26,z],[6.8,3.26,z],'#7396a4',.15);
      box(g,[13.65,.13,1.32],'#a4c8cf',[0,3.4,-3.17],{transparent:true,opacity:.64});
      trolley(g,6.13,.2,'#9cbac4');
    },    excavator(g) {
      for (const x of [-.93, .93]) box(g, [.62, .49, 3.45], '#283035', [x, .25, 0]);
      box(g, [2.25, .73, 2.55], '#dca746', [0, .88, -.2]);
      box(g, [1, 1.08, 1.3], '#477180', [.53, 1.74, .09]);
      beam(g, [-.6, 1.1, .64], [-.6, 2.64, 2.08], '#e3a942', .32);
      beam(g, [-.6, 2.64, 2.08], [-.6, .80, 3.44], '#bc8237', .26);
      box(g, [.98, .57, .98], '#866341', [-.6, .37, 3.57]);
      for (let i = 0; i < 7; i++) box(g, [.48, .35 + (i % 3) * .19, .62], '#a18361', [-4 + i * .39, .21, 1.8 + (i % 2) * .45]).rotation.y = i;
    },
    truck(g) { truck(g, 0, 0); },
    crusher(g) {
      box(g, [2.7, 1.55, 2.1], '#597178', [-2, .78, -.4]);
      const hopper = cylinder(g, 1.37, .71, .9, '#9e8054', [-2, 1.99, -.4], [0, .78, 0], { segments: 4 });
      hopper.receiveShadow = true;
      beam(g, [-.75, .75, -.4], [4.05, 2.2, -.4], '#302e2c', .49);
      for (const x of [.5, 2, 3.6]) box(g, [.18, 1.6, .72], steel, [x, .74, -.4]);
      for (let i = 0; i < 5; i++) box(g, [.46, .28, .52], '#bb936a', [2.9 + (i % 3) * .55, .14, 1 + i * .22]);
    },
    workshop(g) { truck(g, 0, -.2); table(g, -4, -2.4); shelves(g, 4, -2.5); },
    meeting(g) { table(g, 1.3, 0, 3.6, 1.55); desk(g, -3.5, -1.6); for (const x of [0, 1.4, 2.8]) for (const z of [-1.15, 1.15]) box(g, [.52, .51, .53], '#567778', [x, .26, z]); },
    desks(g) { for (const x of [-3.8, -1.3, 1.2, 3.8]) desk(g, x, -1.2); },
    review(g) { desk(g, -2, -1.3); desk(g, 2, -1.3); table(g, 0, 1.15, 2.4, 1.2); box(g, [1.4, .45, .68], white, [0, 1.1, 1.15]); },
    archive(g) { for (const x of [-4, -.9, 2.2]) shelves(g, x, -2); desk(g, 4.2, .55); },
    triage(g) { table(g, -2.6, .3, 3.4); bed(g, 2.9, -.7); for (let i = 0; i < 4; i++) box(g, [.68, .52, .64], '#4c91a0', [-4.1 + i * .89, .27, 2.1]); },
    scanner(g) {
      const gantry = new THREE.Mesh(new THREE.TorusGeometry(1, .26, 12, 40), new THREE.MeshStandardMaterial({ color: white }));
      gantry.position.set(.6, 1.37, -.55);
      gantry.userData.ownedMaterial = true;
      g.add(gantry);
      box(g, [1.54, .32, .87], '#8ea5ad', [.6, .16, -.55]);
      box(g, [.7, .23, 2.5], '#a2d4d5', [.6, .78, .55]);
      box(g, [.65, .7, .8], white, [.6, .36, 1.45]);
      desk(g, -3.5, -1.7);
    },
    beds(g) { for (const x of [-3.9, -.8, 2.35]) bed(g, x, -.62); desk(g, 4.45, 1.5); },
    supplies(g) { for (const x of [-4, -1, 2]) shelves(g, x, -2); table(g, 3.9, .45, 1.45); },
    yard(g) {
      for (const x of [-3, 0, 3]) {
        box(g, [1.85, .18, 1.55], '#9c7651', [x, .1, -.5]);
        for (const dx of [-.45, .45]) for (const dz of [-.36, .36]) box(g, [.82, .66, .66], '#c4a673', [x + dx, .5, -.5 + dz]);
      }
      box(g, [2.08, 2, 1.55], '#c8d4d1', [4.9, 1, -2.25]);
      box(g, [1.3, .67, .04], '#436174', [4.9, 1.42, -1.46]);
    },
    structure(g) {
      for (const x of [-3, 2.5]) for (const z of [-2.3, .45]) box(g, [.48, 4, .5], '#979e9c', [x, 2, z]);
      box(g, [6.1, .24, 3.45], '#b2b3ad', [-.25, 2.16, -.95]);
      box(g, [6.1, .24, 3.45], '#c6c6bc', [-.25, 3.96, -.95]);
      for (let y = .3; y < 5.8; y += .6) {
        box(g, [.52, .1, .58], '#e3a63c', [4.3, y, -2.5]);
        beam(g, [4.04, y, -2.5], [4.55, y + .6, -2.5], '#c58b34', .10);
      }
      for (const x of [4.04, 4.55]) box(g, [.1, 5.8, .1], '#e1a238', [x, 2.9, -2.5]);
      box(g, [8.1, .22, .29], '#e3a63c', [1.15, 5.8, -2.5]);
      beam(g, [-1.85, 5.84, -2.5], [4.3, 6.55, -2.5], '#cc923a', .11);
    },
    pipes(g) { for (const x of [-3.1, -2.28, -1.46, -.64]) cylinder(g, .24, .24, 3.45, '#47768a', [x, .52, -.49], [Math.PI / 2,0,0]); table(g, 2.35, -.85); shelves(g, 4.5, -2.1); },
    trailer(g) { box(g, [10.9, .19, 4.4], '#dedbc9', [0,.1,0]); box(g, [10.9, 2.2,.14], '#788e91', [0,1.17,-2]); for (const x of [-3.2, 0, 3.2]) desk(g, x, -.75); }
  };

  function trolley(parent, x, z, color) {
    for (const dx of [-.31,.31]) for (const dz of [-.43,.43]) {
      cylinder(parent,.095,.095,.065,steel,[x+dx,.10,z+dz],[0,0,Math.PI/2],{segments:8});
    }
    for (const y of [.24,.72]) box(parent,[.71,.08,1],color,[x,y,z]);
    for (const dx of [-.32,.32]) box(parent,[.045,.89,.045],white,[x+dx,.49,z-.44]);
    box(parent,[.74,.045,.045],white,[x,.92,z-.44]);
  }

  function furnish(parent, index) {
    if (key === 'hospital') {
      trolley(parent,5.78,-2.52,'#79b5b9');
      box(parent,[1.24,1.9,.52],'#e0e8e8',[5.78,.95,-3.65]);
      box(parent,[.43,.043,.043],'#66818e',[5.78,1.08,-3.35]);
      for (const x of [-5.6,-2,1.6]) {
        box(parent,[1.9,.032,1.04],'#b3d1d5',[x,.025,-3.72]);
      }
      if (index === 2) {
        for (const x of [-2.45,.72]) {
          box(parent,[.06,1.6,2.4],'#aac7cb',[x,.93,-.85],{transparent:true,opacity:.58,depthWrite:false});
          box(parent,[.07,.07,2.62],'#50717e',[x,1.79,-.85]);
        }
      }
      for (const x of [-5.9,5.9]) cylinder(parent,.16,.19,.45,'#e4e9e9',[x,.22,.5], [0,0,0],{segments:10});
    } else if (key === 'law') {
      box(parent,[1.7,1.48,.46],'#886a55',[5.76,.75,-3.71]);
      box(parent,[1.55,.56,.08],'#c1ccd2',[5.76,1.68,-3.54]);
      for (let row=0; row<4; row++) {
        box(parent,[.98,.023,.022],'#527582',[5.76,1.49+row*.105,-3.48]);
      }
      for (const x of [-5.8,5.75]) {
        cylinder(parent,.25,.21,.36,'#6b675a',[x,.18,-2.66],[0,0,0],{segments:10});
        cylinder(parent,.055,.07,.88,'#526a48',[x,.66,-2.66],[0,0,0],{segments:8});
        for (const side of [-1,1]) box(parent,[.45,.21,.18],'#769568',[x+side*.15,1.02,-2.66]).rotation.z=side*.38;
      }
      box(parent,[2.3,.026,1.42],'#567d82',[-3.5,.021,1.02]);
    } else {
      for (const x of [-6,6]) {
        for (const z of [-3.9,3.28]) cylinder(parent,.009,.14,.35,'#da914e',[x,.17,z],[0,0,0],{segments:10});
      }
      for (let i=0;i<5;i++) {
        const x=-5.74+i*.46;
        box(parent,[.16,.19,.17],'#56626a',[x,.11,-3.66]);
        box(parent,[.094,.83,.08],index%2 ? '#7d7560' : '#ab8648',[x,.46,-3.66]);
      }
      beam(parent,[-5.74,.74,-3.66],[-3.9,.74,-3.66],'#c4a36b',.075);
      if (key === 'build') {
        trolley(parent,5.52,-1.62,'#af6b3e');
        for (let i=0;i<4;i++) box(parent,[1.35,.17,.35],'#ac885e',[-4.85,.09+i*.16,-1.2+i*.12]);
      } else {
        for (let i=0;i<12;i++) {
          const x=3.7+(i%4)*.48, z=-2.96+Math.floor(i/4)*.31;
          box(parent,[.38,.26+(i%3)*.11,.44],'#8e7154',[x,.13,z]).rotation.y=i*.6;
        }
      }
    }
  }

  const sharedRoles = {
    mine: [['Técnico de campo','Conferir a sinalização da área'],['Apoio operacional','Atualizar o andamento com o despacho'],['Supervisor de turno','Verificar o próximo ponto de transferência']],
    law: [['Assistente administrativo','Atualizar o encaminhamento interno'],['Analista documental','Organizar os documentos de apoio'],['Coordenador de equipe','Verificar a próxima entrega']],
    hospital: [['Auxiliar de apoio','Atualizar a disponibilidade de materiais'],['Agente de circulação','Acompanhar os deslocamentos do setor'],['Supervisor de unidade','Conferir pendências operacionais']],
    build: [['Auxiliar de campo','Conferir os materiais disponíveis'],['Técnico de obra','Atualizar o diário da frente'],['Encarregado de apoio','Organizar o próximo posto de trabalho']]
  };
  const entries = sector.stations.map(([name, assets, step, pending, lead, action, support, next, prop], i) => {
    const columns = hospital ? 4 : 2;
    const x = (i % columns - (columns - 1) / 2) * 17.2;
    const z = i < columns ? -6.45 : 6.45;
    const index = String(i + 1).padStart(2, '0');
    const site = new THREE.Group();
    site.position.set(x, 0, z);
    root.add(site);
    box(site, [14.8,.035,10.1], indoor ? '#94aeb1' : '#9a866e', [0,-.028,0]);
    if (indoor && prop !== 'ambulance') {
      box(site, [14.8, 1.38, .15], '#547982', [0,.68,-4.98]);
            box(site, [.15, 1.38, 10], '#69919a', [-7.34,.68,0]);
      for (const dx of [-4.7,4.7]) {
        box(site,[4.27,.79,.071],hospital?'#9bc2ca':'#a0c0c4',[dx,1.78,4.94],{transparent:true,opacity:.44,depthWrite:false}).userData.passThrough=true;
        box(site,[4.30,.08,.10],'#618794',[dx,2.18,4.94]);
        for (const side of [-1,1]) box(site,[.08,2.21,.095],'#618794',[dx+side*2.13,1.1,4.94]);
      }
    }
    const label = document.createElement('canvas');
    label.width = 768;
    label.height = 128;
    const ctx = label.getContext('2d');
    ctx.fillStyle = '#102534';
    ctx.fillRect(0,0,768,128);
    ctx.fillStyle = '#e6f3fa';
    ctx.font = '600 39px sans-serif';
    ctx.fillText(index + '  ' + name, 24, 78);
    const texture = new THREE.CanvasTexture(label);
    texture.colorSpace = THREE.SRGBColorSpace;
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 1.23), new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide }));
    plaque.position.set(0,-.001,4.13);
    plaque.rotation.x = -Math.PI / 2;
    plaque.userData.ownedMaterial = true;
    site.add(plaque);
    props[prop](site);
    furnish(site,i);
    const entry = { index, name, x, z, office: indoor, description: assets + '.', pending, step, mechanics: [] };
    markAsset(site, entry);
    const roles = [[lead,action],[support,next],...sharedRoles[key]];
    const positions = [[-4.7,2.35],[4.5,2.31],[-5.9,-.38],[1.4,3.42],[6.35,.39]];
    const routes = [[2.4,0],[-2.7,0],[0,3.22],[-3.7,0],[0,2.8]];
    roles.forEach(([role,task], j) => {
      const [dx,dz] = positions[j];
      const outfit = key === 'law' ? 'office' : key === 'hospital' ? 'clinical' : 'workwear';
      const palette = key === 'hospital' ? ['#459a9f','#5a81b3','#7399a3','#4b8f83','#a5c8cd'] : ['#4c779b',accent,'#6a8277','#b27053','#6d708a'];
      const person = makeMechanic(root,x+dx,z+dz,palette[j],i * 1.49 + j * 1.62,outfit);
      person.route = routes[j];
      person.facing = dx > 0 ? 1 : -1;
      entry.mechanics.push(registerStaff(person,entry,role,task));
    });
    return entry;
  });
  return {
    entries, name: sector.title, label: sector.name.toUpperCase(), subtitle: entries.length + ' áreas · ' + entries.length * 5 + ' profissionais · dados simulados',
    itemCount: entries.length, mechanicCount: entries.reduce((count, entry) => count + entry.mechanics.length, 0), camera: hospital ? [14, 78, 59] : [14, 49, 38], target: [0, 0, 0],
    info: { name: sector.title, index: '—', description: 'Selecione uma área para ver seu papel no fluxo, a pendência do cenário e os profissionais envolvidos.', mechanics: [] }
  };
}
