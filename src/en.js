/* Versione inglese. L'italiano è la lingua predefinita, l'inglese si attiva dall'indirizzo (#lang=en) con il pulsante in alto.
   Il cambio avviene nella pagina, senza ricaricarla: funziona anche dove l'indirizzo non si può modificare.
   tr() traduce i testi fissi, duo() sceglie tra due frasi con numeri. I testi lunghi sono raccolti per chiave in EN_ARCO, EN_ARCO_INFO, EN_INFO. */
let EN=false;                                                    // lo cambia solo language() in app.js
const duo=(it,en)=>EN?en:it,tr=s=>EN&&EN_TEXT[s]||s;
const EN_TEXT={
  // intestazione e comandi
  'Laboratorio':"Dr. Peter's",'didattico':'Teaching Lab','Caricamento':'Loading',
  'in articolatore':'on the articulator','Come funziona un arco facciale':'How a facebow works','DVO':'OVD','Protrusiva':'Protrusion',
  'Simulazione':'Simulation','Passaggi':'Steps',"Passaggi dell'arco facciale":'Facebow steps','Paziente':'Patient','Montaggio':'Mounting','Rialzo':'Raise OVD','Azzera':'Reset',
  'Risultati e comandi':'Results and controls',"tra l'asse del paziente e quello di un articolatore medio.":"between the patient's axis and that of an average-value articulator.",
  'Montaggio del modello':'Mounting the cast','Montaggio del modello superiore':'Mounting the upper cast','Errore ai denti':'Error at the teeth','Errore in protrusiva':'Error in protrusion',
  '0,3':'0.3','0,5':'0.5','Guida rispetto ai denti':'Guidance vs teeth','in bocca':'in the mouth',
  'Corrispondenze tra paziente, arco e articolatore':'What matches what on the patient, facebow and articulator','Arco':'Facebow','Articolatore':'Articulator',
  'Rialzo agli incisivi':'Increase at the incisors','Tragitto condilare':'Condylar path','Registrazione di protrusiva':'Protrusive record',
  'Parametri avanzati':'Advanced settings','Chiudi parametri':'Close settings','Chiudi':'Close','Protrusione agli incisivi':'Protrusion at the incisors','Guida incisale':'Incisal guidance',
  'Angolo di Balkwill':'Balkwill angle',"Angolo dell'articolatore":'Articulator angle','Distanza asse-incisivi':'Axis-incisor distance',"Mostra l'articolatore medio":'Show the average-value articulator',
  'Ferma':'Stop','Avvia protrusione':'Start protrusion','Avvia rialzo':'Start raising OVD',
  'Senza arco':'Without facebow','Con arco facciale':'With facebow','senza arco':'no facebow','con arco':'facebow',
  'Dott. Pietro Montagna, DDS, MSc. Professore a contratto di Protesi dentaria, Università di Verona':'Dr. Pietro Montagna, DDS, MSc. Adjunct Professor of Prosthodontics, University of Verona, Italy',
  // tabelle e grafici
  'Asse-incisivi':'Axis to incisors','Asse sopra il piano':'Axis above the plane','Inclinazione del piano':'Plane inclination','Errore':'Error','Orizzontale':'Horizontal','Verticale':'Vertical',
  'Incisivi':'Incisors','Secondo molare':'Second molar',"Allungamento dell'asta incisale":'Incisal pin raise','Apertura al secondo molare':'Opening at the second molar',
  'Separazione dei molari':'Molar separation','Guida sul piano occlusale':'Guidance vs occlusal plane','Pendenza cuspidale per bilanciare':'Cusp slope for balance','n.d.':'n/a',
  'Separazione dei molari secondo la protrusione (mm)':'Molar separation vs protrusion (mm)','Protrusione agli incisivi (mm)':'Protrusion at the incisors (mm)','paziente':'patient','articolatore':'articulator',
  'Errore ai denti secondo il rialzo (mm)':'Error at the teeth vs increase (mm)','Rialzo agli incisivi (mm)':'Increase at the incisors (mm)',
  // nomi nel disegno
  'articolatore medio':'average-value articulator','piano occlusale':'occlusal plane','stesso asse':'same axis','tragitto':'path','tragitto del paziente':"patient's path",'asse del paziente':"patient's axis",
  "asse dell'articolatore":'articulator axis','secondo molare':'second molar','arco facciale':'facebow','circa 10 mm':'about 10 mm','posto':'earpiece',"dell'oliva":'position','meato':'ear','acustico':'canal',
  'oliva':'earpiece','branca superiore':'upper member','nasion':'nasion','appoggio nasale':'nasion relator','arcata superiore':'upper arch','forchetta':'bite fork','circa Francoforte':'approx. Frankfort',
  'distanza A':'distance A','stessa distanza A':'same distance A',"distanza A, la stessa dell'arco":'distance A, same as on the facebow','supporto':'transfer','snodato':'jig','olive sfilate':'earpieces out',
  "parallela all'arco":'parallel to the facebow',"branca superiore parallela all'arco, circa Francoforte":'upper member parallel to the facebow, approx. Frankfort plane','attacco':'socket','sfera condilare':'condylar sphere',
  'arco non montato':'facebow not mounted',"qui sarebbe l'arco":'the facebow would be here','base di':'transfer','trasferimento':'stand','denti':'teeth','denti del paziente':"patient's teeth",'sostegno':'support','asta':'incisal','incisale':'pin'
};
const EN_PAIRS={
  ear:['Ear canal','Earpiece','10 mm behind the sphere'],
  axis:['Condyle','10 mm further forward','Condylar sphere'],
  nas:['Nasion','Nasion relator','Upper member'],
  max:['Upper arch','Bite fork','Upper cast']
};
const EN_ARCO={
  5:['Earpieces','Earpieces in the ears','The patient helps place the earpieces in the ear canals, snug but not painful. The condyles lie about 10 mm further forward.'],
  6:['Nasion','Nasion relator in place','Push the nasion relator against the root of the nose and tighten the screw. The facebow now holds itself up. From the front, check that the crossbar across the eyes is parallel to the interpupillary line. This side view does not show the crossbar.'],
  7:['Bite fork','Bite fork on the upper teeth','Cover the bite fork with silicone or wax and press it onto the upper teeth. The patient can bite to hold it still while the material sets.'],
  8:['Jig','Transfer jig','The jointed jig attaches under the facebow at a fixed point, at distance A from the axis. Tighten the facebow in the ears, connect the jig to the bite fork and lock the joints. Then check the interpupillary line again.'],
  9:['Removal','Off the patient','Move the relator away from the nose, widen the facebow and slide the earpieces out. The patient opens and everything comes out together. Do not touch the joints.'],
  10:['Detaching','Detach the facebow','Keep only the jig and the bite fork, locked together. If the attachment of the jig is later placed at the same distance A from the axis and at the same inclination, the bite fork returns to its place even without the facebow.'],
  11:['Stand','Transfer stand','Remove the incisal pin and fix the stand in its place. At the top it has a socket like the one on the facebow, at the same distance A from the axis and at the same inclination. The facebow itself is therefore not mounted.'],
  12:['Attaching','Attach the jig','The jig fits the guide on the stand only one way and slides in up to the stop. Distance and inclination are the same as on the facebow. The joints are still locked, so the bite fork returns to where the upper teeth were.'],
  13:['Upper','Upper cast','A support holds the bite fork from below. The teeth of the cast sit in the imprints, and plaster joins the cast to the upper member.'],
  14:['Lower','Lower cast','Once the plaster has set, remove the bite fork, jig and stand and put the incisal pin back. Mount the lower cast with a wax record taken in centric relation, shown in pink between the teeth. The pin is raised to make up for the thickness of the wax. With the wax removed, it goes back to zero.']
};
const EN_ARCO_INFO={
  s5:['Earpieces','The axis of rotation cannot be seen from outside. The facebow starts from the ear canal, which is easy to find, and estimates the axis at an average distance.\n10 mm is the value for this type of facebow; others use 12 mm. In a single patient the difference is usually within about 6 mm.'],
  s6:['Nasion relator in place','The earpieces hold the facebow only at the back. The front can still move up and down, and the nasion relator sets its inclination. The plane of the facebow becomes roughly parallel to the Frankfort plane.\nIf the patient tilts their head, facebow and teeth tilt together, so the facebow does not have to be parallel to the floor.'],
  s7:['Bite fork','Shallow cusp imprints are enough. In an edentulous patient the bite fork is fixed to the upper occlusion rim.\nThe lower teeth only hold it still, because the facebow does not record the mandible. In the drawing the mouth stays closed for simplicity.'],
  s8:['Transfer jig','The joints adapt to the position of the bite fork and are then locked. From then on the bite fork is fixed relative to the facebow. While they are tightened, a second person holds the facebow still.'],
  s9:['Removal','Loosen only the screw of the nasion relator and the one that opens the facebow. If a joint of the jig moves, the record is lost and must be taken again.'],
  s10:['Detaching','The attachment of the jig has a known position on the facebow, and so also relative to the earpieces and the axis. This is why the facebow is no longer needed.\nOnly the jig and the bite fork go to the laboratory.'],
  s11:['Transfer stand','Facebow and stand are made to work together. The socket has the same distance from the axis, the same height and the same inclination, with nothing to adjust.\nThe upper member rests on the stand, parallel to the plane of the facebow. It therefore represents roughly the Frankfort plane. It is horizontal on the bench, but in the patient that plane may not be parallel to the floor.\nThe dashed line shows where the facebow would be, for comparison only.'],
  s12:['Attaching the jig','The position of the bite fork depends on the attachment and on the joints. The attachment has the same distance A and inclination on the facebow and on the stand, and the joints have stayed locked.\nThe drawing shows the patient faintly in the background, with the bite fork under the upper teeth again.'],
  s13:['Upper cast','The support touches the bite fork without pushing it up. It keeps the weight of the cast and plaster from lowering the fork.\nClose the articulator once without plaster to check the space. Remove the jig when the plaster has set.\nIn an edentulous patient the cast is placed in the record base with the occlusion rim, still fixed to the bite fork.'],
  s14:['Lower cast','The facebow concerns only the maxilla. Centric relation and vertical dimension come from the record between the arches, condylar guidance from eccentric records or average values.\nIf the record is taken at the final vertical dimension, the incisal pin stays at zero.'],
  ear:['Ear canal and earpiece','The earpiece sits in the ear canal. It is not present on the articulator, where its place would be about 10 mm behind the condylar sphere.'],
  axis:['Condyle and condylar sphere','The axis is estimated from its average distance to the earpiece, without the facebow touching the condyle. On the articulator that axis is the line joining the two spheres.'],
  nas:['Nasion and upper member','The nasion is the hollow at the root of the nose. The nasion relator sets the inclination of the facebow.\nThe nasion has no matching point on the articulator. The plane of the facebow, roughly parallel to the Frankfort plane, corresponds to the upper member.'],
  max:['Upper arch and cast','The facebow transfers the position of the upper teeth relative to the axis and the reference plane.']
};
const EN_INFO={
  dist:['Distance between the axes','The hinge axis is the point around which the mandible rotates on opening.\nAn axis that is too high or too low matters about twice as much as one that is too far forward or back.'],
  ap:['Balkwill angle','Angle between the occlusal plane and the line joining the incisors and the condyle.\nAs it increases, the axis sits higher relative to the teeth.'],
  aa:['Articulator angle','Balkwill angle set on the average-value articulator. It matters only when mounting without a facebow.\nThe average in patients is about 20°.'],
  R:['Axis-incisor distance','If it is long, the mandible rotates less for the same increase.'],
  over:['Average-value articulator',"In blue, an articulator with average values, placed on the patient's own teeth."],
  mode:['Mounting',"Decides where the articulator axis falls relative to the teeth.\nWithout a facebow the position is the average one, the same for everyone.\nWith a facebow the patient's axis is transferred to the articulator. Here the two axes coincide for simplicity, but in practice a small error remains."],
  worst:['Error at the teeth','The larger of the horizontal and vertical differences at the teeth between articulator and mouth, for the same increase.\n0.3 and 0.5 mm are indicative thresholds and have no value as clinical limits.\nThe error is smaller if the axis is closer to the true one, or if a new record is taken at the new vertical dimension.'],
  h:['Increase at the incisors','Increase in occlusal vertical dimension (OVD), measured at the incisors.\nThe incisal pin is further from the axis and rises more, while the molars are closer and open less.\nThe skull stays drawn in its starting position.'],
  diff:['Error in protrusion','How much the separation of the second molars differs between articulator and mouth.\nThe 0.3 and 0.5 mm thresholds are used here by convention.'],
  rec:['Protrusive record','Wax bitten with the mandible forward, here by 5 mm. Placed back between the casts, it shows the guidance that suits that mounting.'],
  d:['Protrusion at the incisors','How far the mandible moves forward, measured at the lower incisors.'],
  gp:['Condylar path',"Slope along which the patient's condyle descends as the mandible moves forward. The articulator guidance is set to the same value.\nMeasured relative to the upper member of the articulator. Relative to the Frankfort plane the values are higher."],
  ig:['Incisal guidance','Slope along which the incisors slide in protrusion, relative to the occlusal plane.\nSteeper guidance separates the molars more.'],
  alt:['Axis above the plane','Height of the hinge axis above the occlusal plane extended backwards.'],
  tilt:['Plane inclination','Inclination of the occlusal plane relative to the upper member of the articulator. Without a facebow it is 0°.'],
  xy:['Horizontal and vertical','Horizontal: negative if the tooth is further back on the articulator than in the mouth.\nVertical: positive if the molars open less in the mouth. At the incisors it is zero because the increase is the same.'],
  pin:['Incisal pin raise','How far the incisal pin is raised to obtain the chosen increase. The value applies to this articulator.'],
  open:['Opening at the second molar','Space that opens between the second molars on the articulator. It is smaller than the increase because the molars are closer to the axis.'],
  gap:['Molar separation','Space that opens between the second molars as the mandible moves forward (Christensen phenomenon).\nIt is measured at the occlusal plane, without counting the cusps.'],
  rel:['Guidance vs occlusal plane','Together with incisal guidance it decides how far the molars separate.\nIt is relative to the occlusal plane, so it can differ from the value read on the articulator. A facebow transfers the inclination of this plane. Without a facebow it is lost.'],
  slope:['Cusp slope for balance','Inclination that the cusps and the compensating curve must have at the second molar for the teeth to stay in contact in protrusion.']
};
