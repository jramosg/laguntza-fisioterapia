import type { ImageMetadata } from 'astro';
import AnkleBand from '@images/ankle-resistance-band.webp';
import ConsultaSala from '@images/consulta-sala.jpg';
import DryNeedling from '@images/dry-needling.jpg';
import Electro from '@images/puncture.webp';
import Interview from '@images/interview.webp';
import Osteopathy from '@images/osteopathy-manual-care.webp';
import Prevention from '@images/therapeutic-exercise.webp';
import Rehab from '@images/rehab.webp';
import Shoulder from '@images/shoulder-manual-therapy.webp';
import Taping from '@images/sports-taping.webp';
import type { Langs } from '@i18n/ui';

// Service landing pages rendered by src/pages/[lang]/services/[treatment].astro.
// Each entry is one page per language. Copy follows the same rule as the rest
// of the site: describe what happens in the consultation, never promise an
// outcome, and only mention training Jokin actually holds (see
// src/config/practitioner.ts).

type Item = { title: string; text: string };
type ForWhomItem = Item & { href?: string };
type Faq = { q: string; a: string };

export type TreatmentCopy = {
	seoTitle: string;
	seoDescription: string;
	label: string;
	heroTitle: string;
	heroSubtitle: string;
	imageAlt: string;
	introAlt: string;
	whatIsTitle: string;
	whatIsText: string;
	detailText: string;
	sessionTitle: string;
	session: Item[];
	forWhomTitle: string;
	forWhom: ForWhomItem[];
	goalsTitle: string;
	goals: string[];
	safetyTitle: string;
	safety: string[];
	faqTitle: string;
	faq: Faq[];
	card: string;
};

export type Treatment = {
	slug: string;
	// Hero photo. Vertical photos need the 'portrait' layout: the wide banner
	// crops them down to a strip that shows nothing.
	image: ImageMetadata;
	imageLayout: 'wide' | 'portrait';
	imagePosition: string;
	// A different photo for the intro, so the hero is not repeated below it.
	introImage: ImageMetadata;
	introPosition: string;
	forWhomColumns?: 2 | 3;
	copy: Record<Langs, TreatmentCopy>;
};

export const treatments: Treatment[] = [
	{
		slug: 'fisioterapia-gipuzkoa',
		image: Interview,
		imageLayout: 'wide',
		imagePosition: 'center',
		introImage: Rehab,
		introPosition: 'center',
		copy: {
			es: {
				seoTitle: 'Fisioterapia en Urnieta, Gipuzkoa | Laguntza Fisioterapia',
				seoDescription:
					'Centro de fisioterapia en Urnieta, Gipuzkoa. Tratamiento del dolor, lesiones, rehabilitación, punción seca y ejercicio terapéutico.',
				label: 'Fisioterapia',
				heroTitle: 'Fisioterapia en Gipuzkoa',
				heroSubtitle:
					'Tratamiento profesional y personalizado para tu bienestar',
				imageAlt:
					'Valoración de fisioterapia en Laguntza Fisioterapia, Urnieta',
				introAlt: 'Sesión de fisioterapia en Laguntza Fisioterapia, Urnieta',
				whatIsTitle: 'Tu centro de Fisioterapia en Urnieta',
				whatIsText:
					'En Laguntza Fisioterapia ofrecemos un servicio completo de fisioterapia en Gipuzkoa. Combinamos diferentes técnicas y enfoques para ofrecer el tratamiento más adecuado a cada paciente.',
				detailText:
					'En la práctica, eso significa que la primera sesión es sobre todo escuchar y explorar. Me interesa saber cuándo empezó, qué lo empeora, qué lo alivia, cómo duermes y qué es lo que no puedes hacer y te importa. A partir de ahí exploro movimiento, fuerza y sensibilidad de la zona, y te explico qué creo que está pasando con palabras normales. Salir de la consulta entendiendo tu problema forma parte del tratamiento: es lo que te permite tomar decisiones el resto de la semana, cuando no estás aquí.',
				sessionTitle: 'Cómo es una primera sesión',
				session: [
					{
						title: 'Hablamos',
						text: 'Veinte minutos largos de historia clínica: cuándo empezó, cómo ha evolucionado, qué has probado ya y qué necesitas volver a hacer.'
					},
					{
						title: 'Valoración física',
						text: 'Exploro movilidad, fuerza, control y sensibilidad de la zona y de las que están alrededor, porque el sitio donde duele no siempre es el origen.'
					},
					{
						title: 'Te explico qué veo',
						text: 'Sin tecnicismos innecesarios, con los plazos realistas y diciéndote también lo que no sé todavía.'
					},
					{
						title: 'Empezamos a tratar',
						text: 'Tratamiento en la misma sesión y dos o tres cosas concretas para hacer en casa. Pocas y bien hechas antes que una lista que nadie cumple.'
					}
				],
				forWhomTitle: 'Nuestros servicios de fisioterapia',
				forWhom: [
					{
						title: 'Terapia Manual',
						text: 'Técnicas manuales especializadas para el tratamiento del dolor y las disfunciones musculoesqueléticas.',
						href: '/es/services/terapia-manual-gipuzkoa/'
					},
					{
						title: 'Osteopatía',
						text: 'Enfoque global del cuerpo para restaurar el equilibrio y la función de todos los sistemas.',
						href: '/es/services/osteopatia-gipuzkoa/'
					},
					{
						title: 'Ejercicio Terapéutico',
						text: 'Programas de ejercicios personalizados para la rehabilitación y prevención de lesiones.',
						href: '/es/services/rehabilitacion-ejercicio-terapeutico-gipuzkoa/'
					},
					{
						title: 'Punción Seca',
						text: 'Técnica invasiva para el tratamiento de puntos gatillo y dolor miofascial.',
						href: '/es/services/puncion-seca-gipuzkoa/'
					}
				],
				goalsTitle: 'Beneficios de la Fisioterapia',
				goals: [
					'Alivio del dolor musculoesquelético',
					'Mejora de la movilidad y función',
					'Prevención de futuras lesiones',
					'Recuperación funcional progresiva',
					'Mejora de la calidad de vida'
				],
				safetyTitle: 'Sesiones y cuándo conviene pasar antes por el médico',
				safety: [
					'Depende mucho del problema, pero para orientarte: una molestia reciente y localizada suele responder en tres o cuatro sesiones. Un dolor que llevas meses arrastrando o una lesión con pérdida de fuerza necesita más tiempo, normalmente entre seis y diez sesiones repartidas a lo largo de unas semanas, con el trabajo activo ganando peso a medida que avanzamos. En la segunda o tercera visita ya tenemos información suficiente para decirte si vas por buen camino. Si a las tres o cuatro sesiones no hay ningún cambio, lo revisamos o te derivo: insistir con lo mismo esperando otro resultado no es un plan.',
					'La fisioterapia ayuda en la mayoría de los dolores musculoesqueléticos, pero no todos los dolores son musculoesqueléticos. Si el dolor apareció tras un golpe fuerte y no puedes apoyar o mover la zona, si va acompañado de fiebre, pérdida de peso sin explicación o dolor nocturno que no cede con ningún cambio de postura, si notas pérdida de fuerza que va a más, o si hay alteraciones para controlar esfínteres, lo primero es una valoración médica. Llámame igualmente y te orientaré, pero en esos casos el orden correcto es médico primero.'
				],
				faqTitle: 'Preguntas frecuentes sobre fisioterapia',
				faq: [
					{
						q: '¿Necesito volante o derivación médica?',
						a: 'No. Puedes pedir cita directamente. Si durante la valoración veo algo que necesita una prueba de imagen o la opinión de un médico, te lo digo y te ayudo a orientarte.'
					},
					{
						q: '¿Cuánto dura cada sesión?',
						a: 'La primera unos sesenta minutos, porque la valoración necesita tiempo. Las siguientes entre cuarenta y cinco y cincuenta, según lo que toque ese día.'
					},
					{
						q: '¿Cada cuánto tengo que venir?',
						a: 'Al principio suele ser una vez por semana. En cuanto la cosa se estabiliza espaciamos las citas, porque el objetivo es que dejes de necesitarlas, no que vengas indefinidamente.'
					},
					{
						q: '¿Qué llevo a la primera sesión?',
						a: 'Ropa cómoda con la que te puedas mover, y cualquier informe, radiografía o resonancia que tengas a mano. No hace falta que traigas nada más. Si te han operado o estás en tratamiento con otro profesional, cuéntamelo al principio: cambia bastante cómo planteo la sesión.'
					}
				],
				card: 'Valoración y tratamiento personalizado del dolor, las lesiones y los problemas de movilidad.'
			},
			eu: {
				seoTitle: 'Fisioterapia Urnietan, Gipuzkoan | Laguntza Fisioterapia',
				seoDescription:
					'Fisioterapia zentroa Urnietan, Gipuzkoan. Minaren tratamendua, lesioak, errehabilitazioa, puntzio lehorra eta ariketa terapeutikoa.',
				label: 'Fisioterapia',
				heroTitle: 'Fisioterapia Gipuzkoan',
				heroSubtitle:
					'Zure ongizaterako tratamendu profesional eta pertsonalizatua',
				imageAlt: 'Fisioterapia balorazioa Laguntza Fisioterapian, Urnietan',
				introAlt: 'Fisioterapia saioa Laguntza Fisioterapian, Urnietan',
				whatIsTitle: 'Zure Fisioterapia Zentroa Urnietan',
				whatIsText:
					'Laguntza Fisioterapian fisioterapia zerbitzu oso bat eskaintzen dugu Gipuzkoan. Teknika eta ikuspegi desberdinak konbinatzen ditugu paziente bakoitzari tratamendu egokiena eskaintzeko.',
				detailText:
					'Praktikan, horrek esan nahi du lehen saioa batez ere entzuteko eta aztertzeko dela. Interesatzen zait jakitea noiz hasi zen, zerk okertzen duen, zerk arintzen duen, nola egiten duzun lo eta zer den egin ezin duzuna eta zuretzat garrantzitsua dena. Hortik abiatuta, gunearen mugimendua, indarra eta sentikortasuna aztertzen ditut, eta gertatzen ari dena hitz argietan azaltzen dizut. Kontsultatik zure arazoa ulertuta ateratzea tratamenduaren parte da: horrek ematen dizu asteko gainerako egunetan erabakiak hartzeko aukera.',
				sessionTitle: 'Nolakoa da lehen saio bat',
				session: [
					{
						title: 'Hitz egiten dugu',
						text: 'Hogei minutu luze historia klinikoa egiteko: noiz hasi zen, nola eboluzionatu duen, zer probatu duzun jada eta zer egin nahi duzun berriro.'
					},
					{
						title: 'Balorazio fisikoa',
						text: 'Gunearen eta inguruko eremuen mugikortasuna, indarra, kontrola eta sentikortasuna aztertzen ditut, min ematen duen lekua ez baita beti jatorria izaten.'
					},
					{
						title: 'Ikusten dudana azaltzen dizut',
						text: 'Alferrikako teknikismorik gabe, epe errealistekin eta oraindik ez dakidana ere argi esanez.'
					},
					{
						title: 'Tratatzen hasten gara',
						text: 'Tratamendua saio berean eta etxean egiteko bizpahiru gauza zehatz. Gutxi eta ondo eginda, inork betetzen ez duen zerrenda luze bat baino hobe.'
					}
				],
				forWhomTitle: 'Gure fisioterapia zerbitzuak',
				forWhom: [
					{
						title: 'Terapia Manuala',
						text: 'Minaren eta muskulu-eskeletiko disfuntzioen tratamendurako eskuzko teknika espezializatuak.',
						href: '/eu/services/terapia-manual-gipuzkoa/'
					},
					{
						title: 'Osteopatia',
						text: 'Gorputzaren ikuspegi globala sistema guztien oreka eta funtzioa berreskuratzeko.',
						href: '/eu/services/osteopatia-gipuzkoa/'
					},
					{
						title: 'Ariketa Terapeutikoak',
						text: 'Errehabilitaziorako eta lesioen prebentziorako ariketa programa pertsonalizatuak.',
						href: '/eu/services/rehabilitacion-ejercicio-terapeutico-gipuzkoa/'
					},
					{
						title: 'Puntzio Lehorra',
						text: 'Gatillo-puntuen eta min miofaszialaren tratamendurako teknika inbaditzailea.',
						href: '/eu/services/puncion-seca-gipuzkoa/'
					}
				],
				goalsTitle: 'Fisioterapiaren helburuak',
				goals: [
					'Gihar eta eskeletuko minaren arintzea',
					'Mugikortasuna eta funtzioa hobetzea',
					'Etorkizuneko lesioen prebentzioa',
					'Berreskuratze funtzional progresiboa',
					'Bizi-kalitatearen hobekuntza'
				],
				safetyTitle:
					'Saio kopurua eta noiz komeni den lehenik medikuarengana joatea',
				safety: [
					'Arazoaren araberakoa da asko, baina orientazio gisa: duela gutxi hasitako eta leku jakin batean dagoen ondoez batek hiruzpalau saiotan erantzun ohi du. Hilabeteak daramatzan min batek edo indar-galera duen lesio batek denbora gehiago behar izaten du, normalean sei eta hamar saio artean aste batzuetan zehar banatuta, aurrera egin ahala lan aktiboak pisu handiagoa hartuta. Bigarren edo hirugarren bisitan nahikoa informazio izaten dugu bide onetik goazen ikusteko. Hiruzpalau saiotan aldaketarik ez badago, plana berrikusten dugu edo beste profesional batengana bideratzen zaitut.',
					'Fisioterapiak gihar eta eskeletuko min gehienetan laguntzen du, baina min guztiak ez dira muskulu-eskeletikoak. Mina kolpe gogor baten ondoren agertu bada eta ezin baduzu gunea bermatu edo mugitu, sukarrarekin, azalpenik gabeko pisu-galerarekin edo jarrera aldatuta ere baretzen ez den gaueko minarekin badator, gero eta indar-galera handiagoa nabaritzen baduzu edo esfinterrak kontrolatzeko aldaketak badaude, lehenengo medikuaren balorazioa behar da. Deitu lasai eta orientatuko zaitut, baina kasu horietan medikua da lehen urratsa.'
				],
				faqTitle: 'Fisioterapiari buruzko ohiko galderak',
				faq: [
					{
						q: 'Medikuaren bolantea edo bideratzea behar dut?',
						a: 'Ez. Zuzenean eska dezakezu hitzordua. Balorazioan irudi-proba bat edo mediku baten iritzia behar duen zerbait ikusten badut, esango dizut eta bideratzen lagunduko dizut.'
					},
					{
						q: 'Zenbat irauten du saio bakoitzak?',
						a: 'Lehenengoak hirurogei minutu inguru, balorazioak denbora behar baitu. Hurrengoek berrogeita bost eta berrogeita hamar minutu artean, egun horretan dagokionaren arabera.'
					},
					{
						q: 'Zenbatero etorri behar dut?',
						a: 'Hasieran astean behin izaten da normalean. Egoera egonkortu bezain laster hitzorduak tarte handiagoarekin jartzen ditugu, helburua behar ez izatea baita, ez mugarik gabe etortzea.'
					},
					{
						q: 'Zer eraman behar dut lehen saiora?',
						a: 'Mugitzeko erosoa den arropa, eta eskura duzun edozein txosten, erradiografia edo erresonantzia. Ez duzu beste ezer ekarri beharrik. Ebakuntza egin badizute edo beste profesional batekin tratamenduan bazaude, esan hasieran: saioa planteatzeko modua asko aldatzen baitu.'
					}
				],
				card: 'Minaren, lesioen eta mugikortasun arazoen balorazio eta tratamendu pertsonalizatua.'
			}
		}
	},
	{
		slug: 'terapia-manual-gipuzkoa',
		image: Rehab,
		imageLayout: 'wide',
		imagePosition: 'center 62%',
		introImage: Shoulder,
		introPosition: 'center 68%',
		copy: {
			es: {
				seoTitle: 'Terapia Manual en Urnieta, Gipuzkoa | Laguntza',
				seoDescription:
					'Terapia manual en Urnieta para dolor, movilidad y lesiones musculoesqueléticas. Fisioterapia manual en Gipuzkoa cerca de Donostia.',
				label: 'Terapia Manual',
				heroTitle: 'Terapia Manual en Gipuzkoa',
				heroSubtitle:
					'Técnicas especializadas de fisioterapia manual para tu recuperación',
				imageAlt: 'Tratamiento manual en Laguntza Fisioterapia, Urnieta',
				introAlt: 'Tratamiento manual del hombro',
				whatIsTitle: '¿Qué es la Terapia Manual?',
				whatIsText:
					'La terapia manual reúne técnicas realizadas con las manos para valorar y tratar problemas de movimiento y molestias musculoesqueléticas. Puede incluir movilizaciones articulares y trabajo sobre los tejidos, siempre dentro de un tratamiento adaptado a ti.',
				detailText:
					'En Laguntza Fisioterapia, en Urnieta, parto de lo que te cuesta hacer: girar el cuello, levantar el brazo o moverte en el trabajo. No elijo una técnica solo porque una zona esté dolorida. La valoración, tus preferencias y tu respuesta al tratamiento orientan qué herramienta puede encajar en tu caso.',
				sessionTitle: 'Cómo es una sesión de terapia manual',
				session: [
					{
						title: 'Escucho y valoro',
						text: 'Hablamos de cómo empezaron las molestias, qué las cambia y qué necesitas recuperar. Exploro los movimientos relevantes y reviso los antecedentes que puedan influir en el tratamiento.'
					},
					{
						title: 'Acordamos el tratamiento',
						text: 'Te explico las opciones y para qué propongo cada técnica. Ajusto la intensidad a lo que toleras; puedes preguntar, pedir una pausa o preferir otra opción.'
					},
					{
						title: 'Comprobamos la respuesta',
						text: 'Volvemos a valorar un movimiento o una tarea del principio. Lo que notes ayuda a decidir si mantener el enfoque, modificarlo o completar la valoración.'
					},
					{
						title: 'Lo llevamos a tu día a día',
						text: 'Si encaja en tu situación, añadimos ejercicio y pautas de actividad. Te explico cómo practicarlos y qué observar para revisar juntos el plan en la siguiente visita.'
					}
				],
				forWhomTitle: 'Técnicas que puedo utilizar',
				forWhom: [
					{
						title: 'Movilizaciones',
						text: 'Movimientos guiados de una articulación, adaptando el recorrido y la intensidad a tu respuesta.'
					},
					{
						title: 'Manipulaciones',
						text: 'Técnicas articulares específicas que valoro contigo cuando encajan en el plan; no son imprescindibles en todos los casos.'
					},
					{
						title: 'Tejido blando',
						text: 'Trabajo manual sobre músculos y otros tejidos, ajustando la presión para que puedas tolerarla.'
					},
					{
						title: 'Neurodinamia',
						text: 'Movimientos guiados relacionados con la movilidad y sensibilidad de los nervios, cuando la valoración lo aconseja.'
					}
				],
				goalsTitle: 'Objetivos del tratamiento manual',
				goals: [
					'Trabajar sobre el dolor y las molestias',
					'Facilitar movimientos que te resultan limitados',
					'Mejorar la tolerancia al movimiento',
					'Acompañar el trabajo activo con ejercicio',
					'Avanzar hacia tus actividades cotidianas'
				],
				safetyTitle: 'Cómo acordamos el plan de tratamiento',
				safety: [
					'El número y la frecuencia de las sesiones dependen de la valoración, de tus objetivos y de cómo evoluciones. No hay una cifra válida para todo el mundo. Revisamos si el tratamiento te ayuda a moverte y a hacer las tareas que te importan, y ajustamos el plan con esa información.',
					'Cuéntame tus antecedentes, medicación, intervenciones recientes y tratamientos previos. Esa información puede cambiar las técnicas que propongo. Si tu situación necesita la valoración de otro profesional, te lo explicaré.'
				],
				faqTitle: 'Preguntas sobre terapia manual',
				faq: [
					{
						q: '¿Cuál es la diferencia con un masaje?',
						a: 'Un masaje puede formar parte del tratamiento. En terapia manual, la elección parte de una valoración y de un objetivo concreto de movimiento o función; después revisamos cómo respondes.'
					},
					{
						q: '¿Es necesario que crujan las articulaciones?',
						a: 'No es un objetivo del tratamiento. Hay diferentes técnicas y podemos valorar alternativas a las manipulaciones. La elección se explica y se acuerda contigo.'
					},
					{
						q: '¿Se puede combinar con ejercicio?',
						a: 'Sí. Son herramientas que pueden complementarse dentro del mismo plan. El ejercicio se adapta a tu capacidad y a tus objetivos, sin una rutina idéntica para todas las personas.'
					},
					{
						q: '¿Qué llevo a la primera visita?',
						a: 'Ropa cómoda que permita explorar la zona y moverte. Si tienes informes o indicaciones de otros profesionales, tráelos: ayudan a conocer tu situación y a preparar la valoración.'
					}
				],
				card: 'Técnicas manuales específicas para aliviar el dolor y recuperar el movimiento.'
			},
			eu: {
				seoTitle: 'Terapia Manuala Urnietan, Gipuzkoan | Laguntza',
				seoDescription:
					'Terapia manuala Urnietan. Mina, mugikortasuna eta lesio muskuloeskeletikoak lantzeko. Fisioterapia manuala Gipuzkoan.',
				label: 'Terapia Manuala',
				heroTitle: 'Terapia Manuala Gipuzkoan',
				heroSubtitle:
					'Zure berreskurapenerako fisioterapia manualeko teknika espezializatuak',
				imageAlt: 'Eskuzko tratamendua Laguntza Fisioterapian, Urnietan',
				introAlt: 'Sorbaldaren eskuzko tratamendua',
				whatIsTitle: 'Zer da Terapia Manuala?',
				whatIsText:
					'Terapia manualak eskuekin egindako teknikak biltzen ditu mugimendu-arazoak eta gihar eta eskeletuko minak baloratu eta tratatzeko. Artikulazioen mobilizazioak eta ehunen gaineko lana har ditzake, betiere zuri egokitutako tratamendu baten barruan.',
				detailText:
					'Laguntza Fisioterapian, Urnietan, zail egiten zaizun horretatik abiatzen naiz: lepoa biratzea, besoa altxatzea edo lanean mugitzea. Ez dut teknika bat aukeratzen soilik eremu bat mingarria delako. Balorazioak, zure lehentasunek eta tratamenduarekiko erantzunak gidatzen dute zure kasuan egokia izan daitekeen tresnaren aukeraketa.',
				sessionTitle: 'Nolakoa da terapia manualeko saio bat?',
				session: [
					{
						title: 'Entzuten eta baloratzen dut',
						text: 'Mina nola hasi zen, zerk aldatzen duen eta zer berreskuratu nahi duzun aztertzen dugu. Mugimendu garrantzitsuak baloratu eta tratamenduan eragina izan dezaketen aurrekariak berrikusten ditut.'
					},
					{
						title: 'Tratamendua adosten dugu',
						text: 'Aukerak eta teknika bakoitza zertarako proposatzen dudan azaltzen dizut. Intentsitatea jasan dezakezunera egokitzen dut; galderak egin, atseden bat eskatu edo beste aukera bat nahiago duzula esan dezakezu.'
					},
					{
						title: 'Erantzuna aztertzen dugu',
						text: 'Hasierako mugimendu edo zeregin bat berriro baloratzen dugu. Sentitzen duzunak ikuspegia mantendu, aldatu edo balorazioa osatu behar den erabakitzen laguntzen du.'
					},
					{
						title: 'Zure egunerokora eramaten dugu',
						text: 'Zure egoerarako egokia bada, ariketa eta jarduera-jarraibideak gehitzen ditugu. Nola praktikatu eta zer behatu azaltzen dizut, hurrengo bisitan plana elkarrekin berrikusteko.'
					}
				],
				forWhomTitle: 'Erabil ditzakedan teknikak',
				forWhom: [
					{
						title: 'Mobilizazioak',
						text: 'Artikulazio baten mugimendu gidatuak, mugimendu-tartea eta intentsitatea zure erantzunera egokituz.'
					},
					{
						title: 'Manipulazioak',
						text: 'Planean egokiak direnean zurekin baloratzen ditudan artikulazio-teknika espezifikoak; ez dira kasu guztietan ezinbestekoak.'
					},
					{
						title: 'Ehun bigunak',
						text: 'Giharren eta beste ehunen gaineko eskuzko lana, presioa jasan dezakezunera egokituz.'
					},
					{
						title: 'Neurodinamia',
						text: 'Nerbioen mugikortasunarekin eta sentikortasunarekin lotutako mugimendu gidatuak, balorazioak hala gomendatzen duenean.'
					}
				],
				goalsTitle: 'Eskuzko tratamenduaren helburuak',
				goals: [
					'Mina eta ondoeza lantzea',
					'Zail egiten zaizkizun mugimenduak erraztea',
					'Mugimenduarekiko tolerantzia hobetzea',
					'Ariketa bidezko lan aktiboari laguntzea',
					'Zure eguneroko jardueretara itzultzeko bidean aurrera egitea'
				],
				safetyTitle: 'Nola adosten dugu tratamendu-plana?',
				safety: [
					'Saioen kopurua eta maiztasuna balorazioaren, zure helburuen eta bilakaeraren araberakoak dira. Ez dago guztientzat balio duen kopururik. Tratamenduak mugitzen eta zuretzat garrantzitsuak diren zereginak egiten laguntzen dizun berrikusten dugu, eta informazio horrekin plana egokitzen dugu.',
					'Azaldu zure aurrekariak, medikazioa, azken ebakuntzak eta aurretik jasotako tratamenduak. Informazio horrek proposatzen ditudan teknikak alda ditzake. Zure egoerak beste profesional baten balorazioa behar badu, azalduko dizut.'
				],
				faqTitle: 'Terapia manualari buruzko galderak',
				faq: [
					{
						q: 'Zer desberdintasun dago masaje batekin?',
						a: 'Masajea tratamenduaren parte izan daiteke. Terapia manualean, aukeraketa balorazio batetik eta mugimenduaren edo funtzioaren helburu zehatz batetik abiatzen da; ondoren, zure erantzuna berrikusten dugu.'
					},
					{
						q: 'Artikulazioek krak egitea beharrezkoa da?',
						a: 'Ez da tratamenduaren helburua. Hainbat teknika daude, eta manipulazioen ordezko aukerak balora ditzakegu. Aukeraketa azaldu eta zurekin adosten da.'
					},
					{
						q: 'Ariketarekin konbina daiteke?',
						a: 'Bai. Plan beraren barruan elkar osa dezaketen tresnak dira. Ariketa zure gaitasunera eta helburuetara egokitzen da, pertsona guztientzat errutina bera ezarri gabe.'
					},
					{
						q: 'Zer eraman behar dut lehen bisitara?',
						a: 'Arropa erosoa, eremua baloratu eta mugitu ahal izateko. Beste profesionalen txostenak edo jarraibideak badituzu, ekarri: zure egoera ezagutzen eta balorazioa prestatzen laguntzen dute.'
					}
				],
				card: 'Mina arintzeko eta mugimendua berreskuratzeko eskuzko teknika espezifikoak.'
			}
		}
	},
	{
		slug: 'osteopatia-gipuzkoa',
		image: Osteopathy,
		imageLayout: 'portrait',
		imagePosition: '55% center',
		introImage: Interview,
		introPosition: 'center',
		copy: {
			es: {
				seoTitle: 'Osteopatía en Urnieta, Gipuzkoa | Laguntza Fisioterapia',
				seoDescription:
					'Osteopatía en Urnieta, Gipuzkoa para dolor de espalda, cervicalgias y movilidad. Tratamiento manual cerca de Donostia, Hernani y Andoain.',
				label: 'Osteopatía',
				heroTitle: 'Osteopatía en Gipuzkoa',
				heroSubtitle:
					'Tratamiento integral del cuerpo para restaurar tu equilibrio y bienestar',
				imageAlt: 'Apoyo manual de la cabeza durante un tratamiento',
				introAlt: 'Valoración de osteopatía en Laguntza Fisioterapia, Urnieta',
				whatIsTitle: '¿Qué es la Osteopatía?',
				whatIsText:
					'La osteopatía es una disciplina terapéutica manual que considera el cuerpo como una unidad funcional. Mediante técnicas específicas, el osteópata evalúa y trata las disfunciones de movilidad de los tejidos del cuerpo que pueden alterar el estado de salud.',
				detailText:
					'La osteopatía no es una alternativa a la fisioterapia: es una forma de mirar y de tratar que uso dentro de ella cuando el caso lo pide, con formación de Máster en Osteopatía Estructural. Me sirve especialmente cuando el dolor no se explica del todo por la zona donde aparece, cuando hay restricciones de movilidad que se repiten siempre en el mismo sitio, o cuando alguien lleva tiempo tratándose solo el punto que duele sin mirar lo que hay alrededor. El razonamiento sigue siendo clínico y las expectativas, realistas: trabajo sobre movilidad, dolor y función, no sobre supuestos desajustes que habría que corregir de por vida.',
				sessionTitle: 'Cómo es una sesión de osteopatía',
				session: [
					{
						title: 'Historia y contexto',
						text: 'Antecedentes, cirugías, golpes antiguos, trabajo y descanso. En osteopatía el historial largo aporta bastante.'
					},
					{
						title: 'Valoración global',
						text: 'Exploro la zona que te molesta y también la movilidad de las regiones que se relacionan con ella.'
					},
					{
						title: 'Tratamiento manual',
						text: 'Técnicas articulares, de tejidos blandos y viscerales según lo que haya encontrado, siempre dentro de lo que toleras.'
					},
					{
						title: 'Qué esperar después',
						text: 'Te digo qué es normal notar las siguientes cuarenta y ocho horas y qué haríamos en la próxima cita.'
					}
				],
				forWhomTitle: '¿Qué problemas valoramos con osteopatía?',
				forWhom: [
					{
						title: 'Hernias discales',
						text: 'Abordaje conservador de hernias y protusiones discales dentro de un plan individualizado.'
					},
					{
						title: 'Ciática',
						text: 'Trabajo sobre el dolor irradiado y las molestias relacionadas con el nervio ciático.'
					},
					{
						title: 'Cervicalgias',
						text: 'Tratamiento de tortícolis, rigidez y dolores en la zona cervical.'
					},
					{
						title: 'ATM',
						text: 'Problemas de la articulación temporomandibular (mandíbula) y tensión asociada.'
					}
				],
				goalsTitle: 'Objetivos del tratamiento osteopático',
				goals: [
					'Trabajar el dolor de espalda, cervical y lumbar',
					'Abordar cefaleas de origen cervical o tensional',
					'Mejorar restricciones de movilidad y rigidez',
					'Acompañar la recuperación de lesiones deportivas'
				],
				safetyTitle: 'Sesiones, seguridad y contraindicaciones',
				safety: [
					'Con la osteopatía suelo plantear un bloque corto y valorar. Tres o cuatro sesiones separadas por una o dos semanas dan margen suficiente para ver si el enfoque está funcionando en tu caso. Si responde bien, muchas veces se puede espaciar el seguimiento. Si a las tres sesiones no hay cambios en el dolor ni en la movilidad, cambiamos de enfoque o lo miramos desde otro lado: no tiene sentido encadenar sesiones por inercia.',
					'Hay situaciones en las que las técnicas manipulativas no están indicadas, y forman parte de la valoración: fracturas recientes, osteoporosis avanzada, tratamiento anticoagulante, infecciones activas, algunos problemas vasculares cervicales o sospecha de patología grave. Por eso pregunto por antecedentes y medicación antes de tocar nada. Si algo no está indicado, te lo digo y trabajamos de otra manera, que casi siempre es posible.'
				],
				faqTitle: 'Preguntas frecuentes sobre osteopatía',
				faq: [
					{
						q: '¿La osteopatía sirve para todo?',
						a: 'No, y desconfía de quien te diga lo contrario. Es útil en dolores y restricciones del sistema musculoesquelético. Fuera de ahí, lo honesto es derivarte a quien corresponda.'
					},
					{
						q: '¿Es normal notar molestias después?',
						a: 'Es frecuente notar la zona algo cargada o sensible durante uno o dos días, parecido a después de entrenar. Si va a más o aparece algo distinto de lo que hablamos, llámame.'
					},
					{
						q: '¿Hace falta que crujan las articulaciones?',
						a: 'No. Ese sonido no mide si la técnica ha funcionado, y hay muchas formas de mejorar la movilidad sin manipular. Si prefieres que no lo haga, se hace de otra manera.'
					},
					{
						q: '¿Qué llevo a la primera sesión de osteopatía?',
						a: 'Ropa cómoda con la que te puedas mover y cualquier informe o prueba de imagen que tengas. Cuéntame también intervenciones antiguas, golpes relevantes o medicación actual.'
					}
				],
				card: 'Tratamiento para trabajar la movilidad y la función corporal desde una perspectiva global.'
			},
			eu: {
				seoTitle: 'Osteopatia Urnietan, Gipuzkoan | Laguntza Fisioterapia',
				seoDescription:
					'Osteopatia Urnietan, Gipuzkoan. Bizkarreko mina, lepoko mina eta mugikortasuna lantzeko. Esku bidezko tratamendua Donostia eta Hernanitik gertu.',
				label: 'Osteopatia',
				heroTitle: 'Osteopatia Gipuzkoan',
				heroSubtitle:
					'Gorputzaren tratamendu integrala zure oreka eta ongizatea berreskuratzeko',
				imageAlt: 'Burua eskuekin eutsita eskuzko tratamendu batean',
				introAlt: 'Osteopatia balorazioa Laguntza Fisioterapian, Urnietan',
				whatIsTitle: 'Zer da Osteopatia?',
				whatIsText:
					'Osteopatia gorputza unitate funtzional gisa hartzen duen eskuzko diziplina terapeutikoa da. Teknika espezifikoen bidez, osasun-egoeran eragina izan dezaketen gorputzeko ehunen mugikortasun-disfuntzioak baloratu eta tratatzen dira.',
				detailText:
					'Osteopatia ez da fisioterapiaren alternatiba bat: kasuak hala eskatzen duenean fisioterapiaren barruan erabiltzen dudan begiratzeko eta tratatzeko modu bat da, Egiturazko Osteopatiako Masterraren prestakuntzarekin. Batez ere lagungarria zait mina agertzen den gunearekin bakarrik azaltzen ez denean, mugikortasun-murrizketak beti leku berean errepikatzen direnean, edo norbait denbora luzez min ematen duen puntua bakarrik tratatzen aritu denean inguruan dagoenari begiratu gabe. Arrazoiketa klinikoa da beti, eta itxaropenak errealistak: mugikortasuna, mina eta funtzioa lantzen ditut.',
				sessionTitle: 'Nolakoa da osteopatia saio bat',
				session: [
					{
						title: 'Historia eta testuingurua',
						text: 'Aurrekariak, ebakuntzak, aspaldiko kolpeak, lana eta atsedena. Osteopatian historia luzeak informazio baliotsua ematen du.'
					},
					{
						title: 'Balorazio globala',
						text: 'Min ematen dizun gunea aztertzen dut, baita harekin lotura duten inguruko eremuen mugikortasuna ere.'
					},
					{
						title: 'Eskuzko tratamendua',
						text: 'Aurkitutakoaren arabera artikulazio-teknikak, ehun bigunak eta teknika biszeralak erabiltzen ditut, beti zuk jasaten duzun mugaren barruan.'
					},
					{
						title: 'Ondoren zer espero',
						text: 'Hurrengo berrogeita zortzi orduetan zer nabaritzea den normala eta hurrengo hitzorduan zer egingo genukeen azaltzen dizut.'
					}
				],
				forWhomTitle: 'Zer arazo baloratzen ditugu osteopatiarekin?',
				forWhom: [
					{
						title: 'Disko herniak',
						text: 'Disko hernien eta protusioen lanketa kontserbadorea, banakako plan baten barruan.'
					},
					{
						title: 'Ziatika',
						text: 'Min irradiatuaren eta nerbio ziatikoarekin lotutako ondoezen lanketa.'
					},
					{
						title: 'Zerbikoalgiak',
						text: 'Tortikolisaren, zurruntasunaren eta lepoaldeko minen tratamendua.'
					},
					{
						title: 'ATM',
						text: 'Masailezurreko artikulazioaren arazoak (ATM) eta hari lotutako tentsioa.'
					}
				],
				goalsTitle: 'Osteopatia tratamenduaren helburuak',
				goals: [
					'Bizkarreko, lepoko eta gerrialdeko mina lantzea',
					'Jatorri zerbikaleko edo tentsioko buruko minak lantzea',
					'Mugikortasun-murrizketak eta zurruntasuna hobetzea',
					'Kirol-lesioen errekuperazioan laguntzea'
				],
				safetyTitle: 'Saioak, segurtasuna eta kontraindikazioak',
				safety: [
					'Osteopatiarekin bloke labur bat planteatu eta baloratzea izaten da nire modua. Aste bat edo biko tartearekin egindako hiruzpalau saiok nahikoa tarte ematen dute ikuspegia zure kasuan funtzionatzen ari den ikusteko. Ondo erantzuten badu, jarraipena tarte handiagoarekin egin daiteke. Hiru saiotan minean edo mugikortasunean aldaketarik ez badago, ikuspegia aldatzen dugu edo beste alde batetik begiratzen diogu: ez du zentzurik saioak inertziaz kateatzeak.',
					'Badaude manipulazio-teknikak gomendatzen ez diren egoerak, eta balorazioaren parte dira: azkenaldiko hausturak, osteoporosi aurreratua, tratamendu antikoagulatzailea, infekzio aktiboak, lepoko zenbait arazo baskular edo patologia larriaren susmoa. Horregatik galdetzen dut aurrekariez eta botikez ezer ukitu aurretik. Zerbait egokia ez bada, esango dizut eta beste modu batean lan egingo dugu.'
				],
				faqTitle: 'Osteopatiari buruzko ohiko galderak',
				faq: [
					{
						q: 'Osteopatiak denetarako balio du?',
						a: 'Ez, eta ez fidatu kontrakoa esaten dizunaz. Gihar eta eskeletuko minetan eta mugikortasun-murrizketetan da baliagarria. Hortik kanpo, zintzoena dagokion profesionalarengana bideratzea da.'
					},
					{
						q: 'Normala da ondoren ondoeza nabaritzea?',
						a: 'Ohikoa da gunea pixka bat kargatuta edo sentikor nabaritzea egun batez edo biz, entrenatu ondoren bezala. Okerrera badoa edo hitz egindakoaz bestelako zerbait agertzen bada, deitu iezadazu.'
					},
					{
						q: 'Artikulazioek krak egitea beharrezkoa da?',
						a: 'Ez. Soinu horrek ez du neurtzen teknikak funtzionatu duen, eta manipulaziorik gabe mugikortasuna hobetzeko modu asko daude. Hori ez egitea nahiago baduzu, beste modu batean egiten da.'
					},
					{
						q: 'Zer eraman behar dut lehen osteopatia saiora?',
						a: 'Mugitzeko arropa erosoa eta dituzun txosten edo irudi-probak. Kontatu iezazkidazu aspaldiko ebakuntzak, kolpe garrantzitsuak eta hartzen dituzun botikak ere.'
					}
				],
				card: 'Mugikortasuna eta gorputzaren funtzioa ikuspegi global batetik lantzeko tratamendua.'
			}
		}
	},
	{
		slug: 'rehabilitacion-ejercicio-terapeutico-gipuzkoa',
		image: Prevention,
		imageLayout: 'portrait',
		imagePosition: 'center 25%',
		introImage: Interview,
		introPosition: 'center',
		forWhomColumns: 3,
		copy: {
			es: {
				seoTitle: 'Rehabilitación y Ejercicio Terapéutico en Urnieta',
				seoDescription:
					'Rehabilitación y ejercicio terapéutico en Urnieta, Gipuzkoa. Programas personalizados para lesiones, cirugía, deporte y personas mayores.',
				label: 'Rehabilitación y Ejercicio Terapéutico',
				heroTitle: 'Rehabilitación y Ejercicio Terapéutico',
				heroSubtitle:
					'Programas personalizados para tu recuperación funcional en Gipuzkoa',
				imageAlt: 'Ejercicio de piernas con banda de resistencia',
				introAlt: 'Jokin planificando un programa de ejercicio terapéutico',
				whatIsTitle: '¿Qué es el Ejercicio Terapéutico?',
				whatIsText:
					'El ejercicio terapéutico utiliza movimientos y actividades elegidos según tu valoración y tus objetivos. Puede trabajar fuerza, movilidad, equilibrio o resistencia. La rehabilitación organiza ese trabajo y su seguimiento para ayudarte a recuperar actividades de tu vida diaria.',
				detailText:
					'En mi consulta de Urnieta, Gipuzkoa, el objetivo se concreta contigo: volver a caminar, retomar tu deporte o manejar mejor las tareas cotidianas. El punto de partida puede ser una lesión, una cirugía o una dificultad para moverte. No necesitas experiencia deportiva para plantear un programa adaptado.',
				sessionTitle: 'Cómo planteo tu rehabilitación',
				session: [
					{
						title: 'Valoración y objetivos',
						text: 'Hablamos de tu lesión, actividad habitual y tareas que te cuestan. Valoro las capacidades relevantes para tu objetivo. Si te han operado, revisamos también las indicaciones del equipo que te atiende.'
					},
					{
						title: 'Un punto de partida adaptado',
						text: 'Elegimos ejercicios, cantidad de trabajo y frecuencia según tu capacidad actual. Tienen que encajar en el tiempo, espacio y material que tienes disponible.'
					},
					{
						title: 'Aprender y resolver dudas',
						text: 'Practicamos los movimientos para que entiendas qué buscamos y cómo hacerlos. Me cuentas qué notas y acordamos qué observar entre las visitas.'
					},
					{
						title: 'Revisar y progresar',
						text: 'Revisamos la respuesta al ejercicio y los cambios en tus tareas habituales. Ajustamos la dificultad y la carga cuando procede, en lugar de repetir siempre el mismo programa.'
					}
				],
				forWhomTitle: '¿Para quién está indicado?',
				forWhom: [
					{
						title: 'Después de una cirugía',
						text: 'Trabajo adaptado a las indicaciones recibidas y a la evolución de tu recuperación.'
					},
					{
						title: 'Actividad física y deporte',
						text: 'Preparación gradual para las demandas de la actividad que quieres retomar.'
					},
					{
						title: 'Autonomía cotidiana',
						text: 'Trabajo de capacidades para caminar, subir escaleras o levantarte de una silla.'
					}
				],
				goalsTitle: 'Qué buscamos con el ejercicio',
				goals: [
					'Trabajar fuerza y resistencia',
					'Mejorar movilidad y control del movimiento',
					'Preparar las demandas de tu actividad',
					'Ganar autonomía en tareas cotidianas',
					'Recuperar confianza para moverte'
				],
				safetyTitle: 'Un plan que se revisa contigo',
				safety: [
					'La duración del proceso y la frecuencia de las visitas varían según tu situación, las indicaciones clínicas y tu respuesta al trabajo. Acordamos objetivos que podamos revisar. El seguimiento sirve para resolver dudas, comprobar la evolución y adaptar el programa; no para fijar un calendario igual para todas las personas.',
					'El trabajo entre visitas también se acuerda contigo: qué hacer, cuánto y qué observar. Si un ejercicio te genera dudas o molestias, coméntamelo para revisar la carga o buscar otra opción.'
				],
				faqTitle: 'Preguntas sobre rehabilitación y ejercicio',
				faq: [
					{
						q: '¿Tengo que ir a un gimnasio?',
						a: 'Depende del objetivo y de los recursos que necesitemos. Podemos adaptar el programa al espacio y al material disponible en casa, o tener en cuenta lo que utilizas si ya entrenas.'
					},
					{
						q: '¿Qué hago si un ejercicio me molesta?',
						a: 'Cuéntame qué notas durante y después. No hay un umbral de dolor válido para todo el mundo. Revisamos la respuesta y acordamos si modificar el movimiento, la carga o el plan.'
					},
					{
						q: '¿Sirve también si no hago deporte?',
						a: 'Sí. Los objetivos también pueden ser caminar, levantarte o realizar tareas de casa. La elección de ejercicios parte de tus capacidades y necesidades, aunque nunca hayas entrenado.'
					},
					{
						q: '¿Cómo valoramos si estoy avanzando?',
						a: 'Comparando con el punto de partida: cómo haces una tarea, cuánto movimiento o fuerza tienes y cómo toleras la actividad. Tus sensaciones y dificultades también cuentan al revisar los objetivos.'
					}
				],
				card: 'Programas personalizados para recuperar la función tras una lesión, cirugía o actividad deportiva.'
			},
			eu: {
				seoTitle: 'Errehabilitazioa eta Ariketa Terapeutikoa Urnietan',
				seoDescription:
					'Errehabilitazioa eta ariketa terapeutikoa Urnietan, Gipuzkoan. Lesio, ebakuntza, kirol eta adinekoentzako programa pertsonalizatuak.',
				label: 'Errehabilitazioa eta Ariketa Terapeutikoa',
				heroTitle: 'Errehabilitazioa eta Ariketa Terapeutikoa',
				heroSubtitle:
					'Gipuzkoan zure berreskuratze funtzionalerako programa pertsonalizatuak',
				imageAlt: 'Hanketako ariketa erresistentzia-bandarekin',
				introAlt: 'Jokin ariketa terapeutikoko programa bat planifikatzen',
				whatIsTitle: 'Zer da Ariketa Terapeutikoa?',
				whatIsText:
					'Ariketa terapeutikoak zure balorazioaren eta helburuen arabera aukeratutako mugimenduak eta jarduerak erabiltzen ditu. Indarra, mugikortasuna, oreka edo erresistentzia landu ditzake. Errehabilitazioak lan hori eta jarraipena antolatzen ditu, eguneroko jarduerak berreskuratzen laguntzeko.',
				detailText:
					'Urnietako nire kontsultan, Gipuzkoan, zurekin zehazten dut helburua: berriro oinez ibiltzea, kirolera itzultzea edo eguneroko zereginak hobeto egitea. Abiapuntua lesio bat, ebakuntza bat edo mugitzeko zailtasun bat izan daiteke. Ez duzu kirol-esperientziarik behar programa egokitu bat planteatzeko.',
				sessionTitle: 'Nola planteatzen dut zure errehabilitazioa?',
				session: [
					{
						title: 'Balorazioa eta helburuak',
						text: 'Zure lesioaz, ohiko jardueraz eta zail egiten zaizkizun zereginez hitz egiten dugu. Helbururako garrantzitsuak diren gaitasunak baloratzen ditut. Ebakuntza egin badizute, artatzen zaituen taldearen jarraibideak ere berrikusten ditugu.'
					},
					{
						title: 'Abiapuntu egokitua',
						text: 'Ariketak, lan-kantitatea eta maiztasuna zure egungo gaitasunaren arabera aukeratzen ditugu. Eskuragarri dituzun denbora, espazio eta materialera egokitu behar dira.'
					},
					{
						title: 'Ikasi eta zalantzak argitu',
						text: 'Mugimenduak praktikatzen ditugu, zer bilatzen dugun eta nola egin ulertzeko. Sentitzen duzuna azaltzen didazu, eta bisiten artean zer behatu adosten dugu.'
					},
					{
						title: 'Berrikusi eta aurrera egin',
						text: 'Ariketarekiko erantzuna eta ohiko zereginetako aldaketak berrikusten ditugu. Dagokionean zailtasuna eta karga egokitzen ditugu, programa bera beti errepikatu beharrean.'
					}
				],
				forWhomTitle: 'Norentzat dago indikatuta?',
				forWhom: [
					{
						title: 'Ebakuntza baten ondoren',
						text: 'Jasotako jarraibideetara eta zure berreskurapenaren bilakaerara egokitutako lana.'
					},
					{
						title: 'Jarduera fisikoa eta kirola',
						text: 'Berriro egin nahi duzun jardueraren eskakizunetarako pixkanakako prestaketa.'
					},
					{
						title: 'Eguneroko autonomia',
						text: 'Oinez ibiltzeko, eskailerak igotzeko edo aulki batetik altxatzeko gaitasunak lantzea.'
					}
				],
				goalsTitle: 'Zer bilatzen dugu ariketarekin?',
				goals: [
					'Indarra eta erresistentzia lantzea',
					'Mugikortasuna eta mugimenduaren kontrola hobetzea',
					'Zure jardueraren eskakizunetarako prestatzea',
					'Eguneroko zereginetan autonomia irabaztea',
					'Mugitzeko konfiantza berreskuratzea'
				],
				safetyTitle: 'Zurekin berrikusten den plana',
				safety: [
					'Prozesuaren iraupena eta bisiten maiztasuna zure egoeraren, jarraibide klinikoen eta lanarekiko erantzunaren arabera aldatzen dira. Berrikusi ditzakegun helburuak adosten ditugu. Jarraipenak zalantzak argitzeko, bilakaera aztertzeko eta programa egokitzeko balio du; ez pertsona guztientzat egutegi bera ezartzeko.',
					'Bisiten arteko lana ere zurekin adosten da: zer egin, zenbat eta zer behatu. Ariketa batek zalantzak edo mina sortzen badizkizu, esan, karga berrikusteko edo beste aukera bat bilatzeko.'
				],
				faqTitle: 'Errehabilitazioari eta ariketari buruzko galderak',
				faq: [
					{
						q: 'Gimnasio batera joan behar dut?',
						a: 'Helburuaren eta behar ditugun baliabideen araberakoa da. Programa etxean eskuragarri dituzun espaziora eta materialera egokitu dezakegu, edo dagoeneko entrenatzen baduzu erabiltzen duzuna kontuan hartu.'
					},
					{
						q: 'Zer egin ariketa batek mina sortzen badit?',
						a: 'Azaldu zer sentitzen duzun ariketan zehar eta ondoren. Ez dago guztientzat balio duen min-mailarik. Erantzuna berrikusi eta mugimendua, karga edo plana aldatu behar den adosten dugu.'
					},
					{
						q: 'Kirolik egiten ez badut ere balio du?',
						a: 'Bai. Helburuak oinez ibiltzea, altxatzea edo etxeko zereginak egitea ere izan daitezke. Ariketen aukeraketa zure gaitasunetatik eta beharretatik abiatzen da, inoiz entrenatu ez baduzu ere.'
					},
					{
						q: 'Nola baloratzen dugu aurrera egiten ari naizen?',
						a: 'Abiapuntuarekin alderatuz: zeregin bat nola egiten duzun, zenbateko mugimendua edo indarra duzun eta jarduera nola jasaten duzun. Zure sentsazioak eta zailtasunak ere kontuan hartzen ditugu helburuak berrikustean.'
					}
				],
				card: 'Lesio, ebakuntza edo kirol-jardueraren ondoren funtzioa berreskuratzeko programa pertsonalizatuak.'
			}
		}
	},
	{
		slug: 'puncion-seca-gipuzkoa',
		image: DryNeedling,
		imageLayout: 'portrait',
		imagePosition: 'center 70%',
		introImage: Electro,
		introPosition: 'center 40%',
		copy: {
			es: {
				seoTitle: 'Punción seca en Urnieta, Gipuzkoa | Laguntza Fisioterapia',
				seoDescription:
					'Punción seca en Urnieta con fisioterapeuta colegiado y máster en fisioterapia invasiva. Para dolor muscular y puntos gatillo. Cerca de Hernani, Andoain y Donostia.',
				label: 'Punción seca',
				heroTitle: 'Punción seca en Gipuzkoa',
				heroSubtitle:
					'Fisioterapia invasiva para el dolor muscular, en Urnieta y siempre tras una valoración',
				imageAlt:
					'Tratamiento de punción seca en Laguntza Fisioterapia, Urnieta',
				introAlt: 'Agujas de punción con electroestimulación en una pierna',
				whatIsTitle: '¿Qué es la punción seca?',
				whatIsText:
					'La punción seca es una técnica de fisioterapia invasiva en la que se introduce una aguja muy fina, sin ninguna sustancia, en un punto concreto del músculo. Se utiliza sobre todo en puntos gatillo miofasciales: zonas del músculo sensibles a la presión que pueden estar relacionadas con dolor y con limitación del movimiento.',
				detailText:
					'No es acupuntura ni un tratamiento aislado. La planteo como una herramienta más dentro de un plan que suele incluir terapia manual y ejercicio, y solo cuando la exploración indica que puede tener sentido en tu caso. Si prefieres no utilizar agujas, buscamos otra opción.',
				sessionTitle: 'Cómo es una sesión con punción seca',
				session: [
					{
						title: 'Valoración previa',
						text: 'Hablamos de tu dolor, tu salud y tu medicación. Exploro la zona y localizo los puntos que reproducen tus síntomas.'
					},
					{
						title: 'Te explico la técnica',
						text: 'Te cuento qué voy a hacer, qué puedes notar y qué alternativas hay. Solo sigo adelante con tu consentimiento.'
					},
					{
						title: 'Aplicación',
						text: 'Utilizo agujas estériles de un solo uso. Es habitual notar una contracción breve del músculo o una molestia pasajera. Puedes pedirme parar en cualquier momento.'
					},
					{
						title: 'Después',
						text: 'La zona puede quedar sensible uno o dos días, como unas agujetas. Te indico qué hacer en casa y qué ejercicio acompaña al tratamiento.'
					}
				],
				forWhomTitle: '¿Cuándo puede tener sentido?',
				forWhom: [
					{
						title: 'Dolor de cuello y espalda',
						text: 'Cuando la exploración apunta a un componente muscular en el dolor cervical, dorsal o lumbar.'
					},
					{
						title: 'Hombro, codo y cadera',
						text: 'Como parte del tratamiento de sobrecargas y tendinopatías, junto con ejercicio progresivo.'
					},
					{
						title: 'Sobrecarga deportiva',
						text: 'En gemelos, isquiotibiales, cuádriceps o glúteos, ajustando el momento al calendario de entrenamientos.'
					},
					{
						title: 'Cefalea tensional y mandíbula',
						text: 'Cuando la musculatura del cuello o de la masticación participa en los síntomas.'
					}
				],
				goalsTitle: 'Qué buscamos',
				goals: [
					'Reducir la sensibilidad de un punto doloroso',
					'Facilitar un movimiento que está limitado',
					'Tolerar mejor el ejercicio y la carga',
					'Combinarla con trabajo activo, no sustituirlo',
					'Revisar la respuesta antes de repetirla'
				],
				safetyTitle: 'Seguridad y contraindicaciones',
				safety: [
					'La punción seca es un acto sanitario. Soy fisioterapeuta colegiado (COFPV 3618), con máster en fisioterapia invasiva y formación específica en técnicas miofasciales y punción seca.',
					'No se aplica en todos los casos. Avísame si tomas anticoagulantes, si estás embarazada, si tienes miedo a las agujas, alergia a metales, una infección o una enfermedad que afecte a las defensas. En esas situaciones valoramos si conviene o elegimos otra técnica.'
				],
				faqTitle: 'Preguntas frecuentes sobre punción seca',
				faq: [
					{
						q: '¿Duele la punción seca?',
						a: 'Puede resultar molesta durante unos segundos, sobre todo cuando el músculo responde con una contracción breve. Después es frecuente notar la zona cargada durante uno o dos días. Adapto la técnica a lo que toleras.'
					},
					{
						q: '¿Cuántas sesiones hacen falta?',
						a: 'Depende de cada caso. Tras la primera aplicación revisamos cómo has respondido y decidimos si tiene sentido repetirla. No es una técnica que se aplique en todas las sesiones.'
					},
					{
						q: '¿En qué se diferencia de la acupuntura?',
						a: 'Usan agujas parecidas, pero parten de planteamientos distintos. La punción seca se basa en la exploración anatómica y neuromuscular, y se dirige a puntos concretos del músculo identificados en la valoración.'
					},
					{
						q: '¿Puedo hacer deporte después?',
						a: 'Normalmente puedes seguir con actividad suave. Te recomendaré evitar esfuerzos intensos con esa zona durante las primeras 24 a 48 horas, según cómo te encuentres.'
					},
					{
						q: '¿Dónde se hace la punción seca?',
						a: 'En la consulta de Laguntza Fisioterapia, en Zubitxo Plaza 3, Urnieta. Vienen pacientes de Hernani, Andoain, Lasarte-Oria y Donostia. Se atiende con cita previa.'
					}
				],
				card: 'Fisioterapia invasiva para el dolor muscular y los puntos gatillo, tras una valoración individual.'
			},
			eu: {
				seoTitle: 'Puntzio lehorra Urnietan, Gipuzkoa | Laguntza Fisioterapia',
				seoDescription:
					'Puntzio lehorra Urnietan, fisioterapeuta elkargokide eta fisioterapia inbaditzaileko masterdunarekin. Muskulu-minerako eta gatillo-puntuetarako. Hernani, Andoain eta Donostiatik gertu.',
				label: 'Puntzio lehorra',
				heroTitle: 'Puntzio lehorra Gipuzkoan',
				heroSubtitle:
					'Fisioterapia inbaditzailea muskulu-minerako, Urnietan eta beti balorazio baten ondoren',
				imageAlt:
					'Puntzio lehorreko tratamendua Laguntza Fisioterapian, Urnietan',
				introAlt: 'Puntzio-orratzak elektroestimulazioarekin hanka batean',
				whatIsTitle: 'Zer da puntzio lehorra?',
				whatIsText:
					'Puntzio lehorra fisioterapia inbaditzaileko teknika bat da: orratz oso fin bat, inolako substantziarik gabe, muskuluaren puntu jakin batean sartzen da. Batez ere gatillo-puntu miofaszialetan erabiltzen da, hau da, presioarekiko sentikorrak diren eta minarekin edo mugimenduaren mugarekin lotuta egon daitezkeen muskulu-guneetan.',
				detailText:
					'Ez da akupuntura, ezta tratamendu isolatu bat ere. Plan baten barruko tresna bat gehiago da niretzat, normalean terapia manualarekin eta ariketarekin batera, eta azterketak zure kasuan zentzua izan dezakeela adierazten duenean bakarrik erabiltzen dut. Orratzik nahi ez baduzu, beste aukera bat bilatuko dugu.',
				sessionTitle: 'Nolakoa da puntzio lehorreko saio bat',
				session: [
					{
						title: 'Aurretiko balorazioa',
						text: 'Zure minaz, osasunaz eta botikez hitz egingo dugu. Gunea aztertu eta zure sintomak eragiten dituzten puntuak bilatuko ditut.'
					},
					{
						title: 'Teknika azalduko dizut',
						text: 'Zer egingo dudan, zer nabari dezakezun eta zer aukera dauden esango dizut. Zure baimenarekin bakarrik jarraituko dut.'
					},
					{
						title: 'Aplikazioa',
						text: 'Erabilera bakarreko orratz esterilak erabiltzen ditut. Ohikoa da muskuluaren uzkurdura labur bat edo une bateko ondoeza nabaritzea. Edozein unetan gelditzeko eska dezakezu.'
					},
					{
						title: 'Ondoren',
						text: 'Gunea sentikor gera daiteke egun batez edo biz, aguxetak balira bezala. Etxean zer egin eta tratamenduarekin batera zer ariketa egin azalduko dizut.'
					}
				],
				forWhomTitle: 'Noiz izan dezake zentzua?',
				forWhom: [
					{
						title: 'Lepoko eta bizkarreko mina',
						text: 'Azterketak lepoko, bizkarreko edo gerrialdeko minean muskulu-osagai bat dagoela adierazten duenean.'
					},
					{
						title: 'Sorbalda, ukondoa eta aldaka',
						text: 'Gainkargen eta tendinopatien tratamenduaren zati gisa, ariketa progresiboarekin batera.'
					},
					{
						title: 'Kirol-gainkarga',
						text: 'Bikietan, iskiotibialetan, kuadrizepsean edo gluteoetan, unea entrenamendu-egutegira egokituz.'
					},
					{
						title: 'Tentsio-buruko mina eta masailezurra',
						text: 'Lepoko edo mastekatzeko muskuluek sintometan parte hartzen dutenean.'
					}
				],
				goalsTitle: 'Zer bilatzen dugu',
				goals: [
					'Puntu mingarri baten sentikortasuna gutxitzea',
					'Mugatuta dagoen mugimendu bat erraztea',
					'Ariketa eta karga hobeto jasatea',
					'Lan aktiboarekin uztartzea, ez ordezkatzea',
					'Erantzuna berrikustea errepikatu aurretik'
				],
				safetyTitle: 'Segurtasuna eta kontraindikazioak',
				safety: [
					'Puntzio lehorra osasun-ekintza bat da. Fisioterapeuta elkargokidea naiz (COFPV 3618), fisioterapia inbaditzaileko masterra eta teknika miofaszialetan eta puntzio lehorrean prestakuntza espezifikoa ditut.',
					'Ez da kasu guztietan aplikatzen. Esan iezadazu antikoagulanteak hartzen badituzu, haurdun bazaude, orratzei beldurra badiezu, metalei alergia baduzu, edo infekzio bat edo defentsei eragiten dien gaixotasun bat baduzu. Egoera horietan komeni den baloratuko dugu, edo beste teknika bat aukeratuko dugu.'
				],
				faqTitle: 'Puntzio lehorrari buruzko ohiko galderak',
				faq: [
					{
						q: 'Min ematen du puntzio lehorrak?',
						a: 'Segundo batzuez deserosoa izan daiteke, batez ere muskuluak uzkurdura labur batekin erantzuten duenean. Ondoren, ohikoa da gunea kargatuta nabaritzea egun batez edo biz. Teknika zuk jasaten duzunera egokitzen dut.'
					},
					{
						q: 'Zenbat saio behar dira?',
						a: 'Kasuaren araberakoa da. Lehen aplikazioaren ondoren nola erantzun duzun aztertuko dugu, eta errepikatzeak zentzurik duen erabakiko dugu. Ez da saio guztietan aplikatzen den teknika.'
					},
					{
						q: 'Zertan bereizten da akupunturatik?',
						a: 'Antzeko orratzak erabiltzen dituzte, baina abiapuntu desberdina dute. Puntzio lehorra azterketa anatomiko eta neuromuskularrean oinarritzen da, eta balorazioan identifikatutako muskulu-puntu jakinetara zuzentzen da.'
					},
					{
						q: 'Kirola egin dezaket ondoren?',
						a: 'Normalean jarduera arinarekin jarrai dezakezu. Lehen 24-48 orduetan gune horrekin ahalegin handiak saihestea gomendatuko dizut, nola zauden kontuan hartuta.'
					},
					{
						q: 'Non egiten da puntzio lehorra?',
						a: 'Laguntza Fisioterapiako kontsultan, Urnietako Zubitxo Plaza 3an. Hernani, Andoain, Lasarte-Oria eta Donostiatik etortzen dira pazienteak. Aldez aurreko hitzorduarekin artatzen da.'
					}
				],
				card: 'Fisioterapia inbaditzailea muskulu-minerako eta gatillo-puntuetarako, banakako balorazio baten ondoren.'
			}
		}
	},
	{
		slug: 'fisioterapia-deportiva-gipuzkoa',
		image: Taping,
		imageLayout: 'portrait',
		imagePosition: 'center 45%',
		introImage: AnkleBand,
		introPosition: 'center 60%',
		copy: {
			es: {
				seoTitle:
					'Fisioterapia deportiva en Urnieta, Gipuzkoa | Laguntza Fisioterapia',
				seoDescription:
					'Fisioterapia deportiva y readaptación de lesiones en Urnieta. Fisioterapeuta del Deusto FC con máster en readaptación deportiva. Cerca de Hernani, Andoain y Donostia.',
				label: 'Fisioterapia deportiva',
				heroTitle: 'Fisioterapia deportiva en Gipuzkoa',
				heroSubtitle:
					'Lesiones deportivas y vuelta a la actividad, en Urnieta y a tu ritmo',
				imageAlt: 'Vendaje neuromuscular en la rodilla de un deportista',
				introAlt: 'Ejercicio de tobillo con banda elástica',
				whatIsTitle: '¿Qué es la fisioterapia deportiva?',
				whatIsText:
					'La fisioterapia deportiva se ocupa de las lesiones y molestias relacionadas con el deporte y la actividad física: desde una sobrecarga o un esguince hasta la recuperación después de una operación. El objetivo no es solo que deje de doler, sino que puedas volver a entrenar o competir con confianza.',
				detailText:
					'Trabajo como fisioterapeuta del equipo sénior del Deusto FC y tengo un máster en readaptación deportiva. Eso me permite acompañarte en todo el recorrido: la valoración de la lesión, el tratamiento en camilla cuando hace falta y, sobre todo, la progresión de carga hasta tu deporte. Da igual que corras, juegues a fútbol o a pelota, vayas al monte o hagas CrossFit.',
				sessionTitle: 'Cómo trabajamos una lesión deportiva',
				session: [
					{
						title: 'Entender la lesión',
						text: 'Cómo ocurrió, qué deporte haces, cuánto entrenas y qué tienes por delante. Exploro la zona y las capacidades que tu deporte te exige.'
					},
					{
						title: 'Calmar y proteger',
						text: 'En la fase inicial ajustamos la carga para que el tejido se recupere sin parar más de lo necesario. Terapia manual o punción seca si encajan.'
					},
					{
						title: 'Recuperar capacidad',
						text: 'Fuerza, movilidad y control con ejercicios que progresan según tu respuesta, no según un calendario fijo.'
					},
					{
						title: 'Volver a tu deporte',
						text: 'Reintroducimos carrera, saltos, cambios de dirección o gestos específicos de forma gradual, con criterios claros para cada paso.'
					}
				],
				forWhomTitle: 'Lesiones que veo con frecuencia',
				forWhom: [
					{
						title: 'Lesiones musculares',
						text: 'Roturas de fibras y sobrecargas en isquiotibiales, gemelos, cuádriceps o aductores.'
					},
					{
						title: 'Esguinces y rodilla',
						text: 'Esguince de tobillo, dolor de rodilla al correr y recuperación tras cirugía de menisco o ligamento.'
					},
					{
						title: 'Tendinopatías',
						text: 'Tendón de Aquiles, rotuliano, hombro o codo, con un plan de carga progresiva.'
					},
					{
						title: 'Prevención y carga',
						text: 'Si encadenas molestias o vuelves tras un parón, revisamos cómo entrenas y qué te falta reforzar.'
					}
				],
				goalsTitle: 'Qué buscamos',
				goals: [
					'Saber qué tienes y qué puedes seguir haciendo',
					'Parar solo lo necesario',
					'Recuperar fuerza y confianza en la zona lesionada',
					'Volver a entrenar con una progresión clara',
					'Reducir el riesgo de recaída'
				],
				safetyTitle: 'Coordinación con tu entorno',
				safety: [
					'Si te ha visto un traumatólogo o un médico deportivo, trabajo con sus indicaciones y con las pruebas que tengas. Si durante la valoración aparece algo que conviene que revise un médico, te lo diré.',
					'Cuando entrenas con un club o un preparador, podemos coordinar la carga para que la recuperación y el entrenamiento vayan en la misma dirección.'
				],
				faqTitle: 'Preguntas frecuentes sobre fisioterapia deportiva',
				faq: [
					{
						q: '¿Tengo que dejar de entrenar?',
						a: 'No necesariamente. En muchos casos se puede seguir con parte de la actividad, adaptando la carga. Lo decidimos tras la valoración y lo revisamos según evolucionas.'
					},
					{
						q: '¿Cuándo debo ir al fisio tras una lesión?',
						a: 'Cuanto antes tengas una valoración, antes sabrás qué hacer y qué evitar. Si hay mucha hinchazón, deformidad o no puedes apoyar, acude primero a un servicio médico.'
					},
					{
						q: '¿Atiendes solo a deportistas federados?',
						a: 'No. Atiendo a cualquier persona activa: quien compite, quien sale a correr o al monte los fines de semana y quien quiere empezar a moverse sin lesionarse.'
					},
					{
						q: '¿Cuánto tardaré en volver?',
						a: 'Depende de la lesión, del deporte y de tu punto de partida. Tras la valoración puedo darte una orientación y los criterios que marcarán cada fase.'
					},
					{
						q: '¿Dónde está la consulta?',
						a: 'En Zubitxo Plaza 3, Urnieta, cerca de Hernani, Andoain, Lasarte-Oria y Donostia. Se atiende con cita previa por WhatsApp o teléfono.'
					}
				],
				card: 'Lesiones deportivas y readaptación para volver a entrenar y competir con confianza.'
			},
			eu: {
				seoTitle:
					'Kirol-fisioterapia Urnietan, Gipuzkoa | Laguntza Fisioterapia',
				seoDescription:
					'Kirol-fisioterapia eta lesioen erreadaptazioa Urnietan. Deusto FCko fisioterapeuta, kirol-erreadaptazioko masterrarekin. Hernani, Andoain eta Donostiatik gertu.',
				label: 'Kirol-fisioterapia',
				heroTitle: 'Kirol-fisioterapia Gipuzkoan',
				heroSubtitle:
					'Kirol-lesioak eta jarduerara itzulera, Urnietan eta zure erritmoan',
				imageAlt: 'Bendaje neuromuskularra kirolari baten belaunean',
				introAlt: 'Orkatilako ariketa banda elastikoarekin',
				whatIsTitle: 'Zer da kirol-fisioterapia?',
				whatIsText:
					'Kirol-fisioterapiak kirolarekin eta jarduera fisikoarekin lotutako lesioak eta ondoezak lantzen ditu: gainkarga edo bihurritu batetik hasi eta ebakuntza baten ondorengo errekuperazioraino. Helburua ez da mina kentzea bakarrik, baizik eta berriro konfiantzaz entrenatu edo lehiatu ahal izatea.',
				detailText:
					'Deusto FCko senior taldeko fisioterapeuta naiz, eta kirol-erreadaptazioko masterra dut. Horri esker, bide osoan lagun zaitzaket: lesioaren balorazioan, behar denean ohatilako tratamenduan eta, batez ere, zure kirolera iritsi arteko karga-progresioan. Berdin dio korrika egiten duzun, futbolean edo pilotan jokatzen duzun, mendira joaten zaren edo CrossFit egiten duzun.',
				sessionTitle: 'Nola lantzen dugu kirol-lesio bat',
				session: [
					{
						title: 'Lesioa ulertu',
						text: 'Nola gertatu zen, zer kirol egiten duzun, zenbat entrenatzen duzun eta zer duzun aurretik. Gunea eta zure kirolak eskatzen dizkizun gaitasunak aztertuko ditut.'
					},
					{
						title: 'Lasaitu eta babestu',
						text: 'Hasierako fasean karga egokituko dugu, ehuna berreskura dadin behar baino gehiago gelditu gabe. Terapia manuala edo puntzio lehorra, egokiak badira.'
					},
					{
						title: 'Gaitasuna berreskuratu',
						text: 'Indarra, mugikortasuna eta kontrola, zure erantzunaren arabera aurrera egiten duten ariketekin, ez egutegi finko baten arabera.'
					},
					{
						title: 'Zure kirolera itzuli',
						text: 'Lasterketa, jauziak, norabide-aldaketak edo keinu espezifikoak pixkanaka sartuko ditugu berriro, urrats bakoitzerako irizpide argiekin.'
					}
				],
				forWhomTitle: 'Maiz ikusten ditudan lesioak',
				forWhom: [
					{
						title: 'Muskulu-lesioak',
						text: 'Zuntz-hausturak eta gainkargak iskiotibialetan, bikietan, kuadrizepsean edo aduktoreetan.'
					},
					{
						title: 'Bihurrituak eta belauna',
						text: 'Orkatilako bihurritua, korrika egitean belauneko mina, eta menisko edo lotailuko ebakuntzaren ondorengo errekuperazioa.'
					},
					{
						title: 'Tendinopatiak',
						text: 'Akilesen tendoia, tendoi errotulianoa, sorbalda edo ukondoa, karga progresiboko plan batekin.'
					},
					{
						title: 'Prebentzioa eta karga',
						text: 'Ondoezak kateatzen badituzu edo geldialdi baten ondoren itzultzen bazara, nola entrenatzen duzun eta zer indartu behar duzun aztertuko dugu.'
					}
				],
				goalsTitle: 'Zer bilatzen dugu',
				goals: [
					'Zer duzun eta zer egiten jarrai dezakezun jakitea',
					'Behar dena bakarrik gelditzea',
					'Lesionatutako gunean indarra eta konfiantza berreskuratzea',
					'Progresio argi batekin entrenatzera itzultzea',
					'Berriro lesionatzeko arriskua gutxitzea'
				],
				safetyTitle: 'Zure ingurunearekin koordinazioa',
				safety: [
					'Traumatologo edo kirol-mediku batek ikusi bazaitu, haren jarraibideekin eta dituzun probekin lan egingo dut. Balorazioan mediku batek berrikustea komeni den zerbait agertzen bada, esango dizut.',
					'Klub edo prestatzaile batekin entrenatzen baduzu, karga koordina dezakegu, errekuperazioa eta entrenamendua norabide berean joan daitezen.'
				],
				faqTitle: 'Kirol-fisioterapiari buruzko ohiko galderak',
				faq: [
					{
						q: 'Entrenatzeari utzi behar diot?',
						a: 'Ez nahitaez. Kasu askotan jardueraren zati batekin jarrai daiteke, karga egokituz. Balorazioaren ondoren erabakiko dugu, eta zure bilakaeraren arabera berrikusiko dugu.'
					},
					{
						q: 'Noiz joan behar dut fisioterapeutarengana lesio baten ondoren?',
						a: 'Zenbat eta lehenago balorazio bat izan, orduan eta lehenago jakingo duzu zer egin eta zer saihestu. Hantura handia, deformazioa edo oina bermatzeko ezintasuna badago, joan lehenengo mediku-zerbitzu batera.'
					},
					{
						q: 'Kirolari federatuak bakarrik artatzen dituzu?',
						a: 'Ez. Pertsona aktibo oro artatzen dut: lehiatzen dena, asteburuetan korrika edo mendira ateratzen dena eta lesionatu gabe mugitzen hasi nahi duena.'
					},
					{
						q: 'Zenbat denbora beharko dut itzultzeko?',
						a: 'Lesioaren, kirolaren eta zure abiapuntuaren araberakoa da. Balorazioaren ondoren orientazio bat eta fase bakoitza markatuko duten irizpideak eman diezazkizuket.'
					},
					{
						q: 'Non dago kontsulta?',
						a: 'Urnietako Zubitxo Plaza 3an, Hernani, Andoain, Lasarte-Oria eta Donostiatik gertu. Aldez aurreko hitzorduarekin artatzen da, WhatsApp edo telefono bidez.'
					}
				],
				card: 'Kirol-lesioak eta erreadaptazioa, konfiantzaz entrenatzera eta lehiatzera itzultzeko.'
			}
		}
	},
	{
		slug: 'neuromodulacion-gipuzkoa',
		image: Electro,
		imageLayout: 'portrait',
		imagePosition: 'center 40%',
		introImage: ConsultaSala,
		introPosition: 'center',
		copy: {
			es: {
				seoTitle:
					'Neuromodulación en Urnieta, Gipuzkoa | Laguntza Fisioterapia',
				seoDescription:
					'Neuromodulación percutánea ecoguiada en Urnieta con fisioterapeuta colegiado y máster en fisioterapia invasiva. Cerca de Hernani, Andoain y Donostia.',
				label: 'Neuromodulación',
				heroTitle: 'Neuromodulación en Gipuzkoa',
				heroSubtitle:
					'Neuromodulación percutánea ecoguiada en Urnieta para modular el dolor y acompañar la recuperación neuromuscular',
				imageAlt:
					'Aplicación de neuromodulación percutánea con electroestimulación en Laguntza Fisioterapia, Urnieta',
				introAlt:
					'Sala de tratamiento de Laguntza Fisioterapia en Urnieta, Gipuzkoa',
				whatIsTitle: '¿Qué es la neuromodulación percutánea?',
				whatIsText:
					'La neuromodulación percutánea es una técnica de fisioterapia invasiva en la que se aplica una corriente eléctrica suave y controlada a través de una aguja fina, guiada por ecografía musculoesquelética, cerca de un nervio periférico o de un punto motor. Se utiliza para modular la señal de dolor y facilitar el control neuromuscular.',
				detailText:
					'No es un tratamiento aislado ni una solución válida para cualquier caso. La planteo dentro de un plan individualizado que suele combinar terapia manual y ejercicio terapéutico, y solo cuando la valoración clínica y la exploración ecográfica indican que puede encajar contigo. Si prefieres evitar agujas o corriente, elegimos otra alternativa.',
				sessionTitle: 'Cómo es una sesión de neuromodulación',
				session: [
					{
						title: 'Valoración clínica',
						text: 'Hablamos de tus síntomas, antecedentes y medicación. Exploro el movimiento, la sensibilidad y las estructuras implicadas, apoyándome en la ecografía musculoesquelética.'
					},
					{
						title: 'Explicación y consentimiento',
						text: 'Te explico paso a paso qué voy a hacer, qué sensación puedes notar con la corriente y qué alternativas existen. Solo aplico la técnica con tu consentimiento.'
					},
					{
						title: 'Aplicación ecoguiada',
						text: 'Con agujas estériles de un solo uso y control ecográfico, coloco la aguja junto a la estructura diana y aplico una corriente de baja intensidad ajustada a tu tolerancia.'
					},
					{
						title: 'Seguimiento y ejercicio',
						text: 'Al terminar revisamos tu respuesta y acordamos pautas y ejercicios adaptados para consolidar el trabajo entre sesiones.'
					}
				],
				forWhomTitle: '¿Cuándo puede tener sentido?',
				forWhom: [
					{
						title: 'Dolor persistente o neuropático',
						text: 'Cuando la valoración señala sensibilidad nerviosa o dolor que se mantiene en el tiempo, como ciática o irritaciones nerviosas.'
					},
					{
						title: 'Tendinopatías y sobrecargas',
						text: 'En hombro, codo, rodilla o tendón de Aquiles, como apoyo para tolerar mejor el trabajo de fuerza progresiva.'
					},
					{
						title: 'Control neuromuscular',
						text: 'Cuando un músculo responde con debilidad o inhibición tras una lesión o intervención y cuesta activarlo.'
					},
					{
						title: 'Atrapamientos y rigidez',
						text: 'En molestias relacionadas con recorridos nerviosos o limitaciones de movilidad, siempre tras exploración.'
					}
				],
				goalsTitle: 'Qué buscamos',
				goals: [
					'Modular la sensibilidad y el dolor en la zona afectada',
					'Facilitar la activación y el control muscular',
					'Mejorar la tolerancia al movimiento y a la carga',
					'Complementar el ejercicio terapéutico y la terapia manual',
					'Evaluar tu respuesta antes de decidir nuevas aplicaciones'
				],
				safetyTitle: 'Seguridad y contraindicaciones',
				safety: [
					'La neuromodulación percutánea es un procedimiento sanitario de fisioterapia invasiva. Soy fisioterapeuta colegiado (COFPV 3618) y cuento con el Máster en Fisioterapia Invasiva, además de ecografía musculoesquelética en consulta para guiar la aplicación.',
					'No está indicada en todas las personas. Avísame si llevas marcapasos u otro dispositivo electrónico implantado, si tomas anticoagulantes, si estás embarazada, si tienes miedo a las agujas, alergia a metales o una infección activa. En esos casos valoramos si conviene o trabajamos con técnicas no invasivas.'
				],
				faqTitle: 'Preguntas frecuentes sobre neuromodulación',
				faq: [
					{
						q: '¿Es doloroso el tratamiento?',
						a: 'Se busca que sea bien tolerado. Durante la aplicación suele notarse un hormigueo suave o una pequeña contracción rítmica del músculo. La intensidad se ajusta en todo momento a tu comodidad.'
					},
					{
						q: '¿Cuántas sesiones suelen hacer falta?',
						a: 'Depende del origen del problema y de cómo respondas. Tras las primeras sesiones revisamos la evolución del dolor y la función para decidir si tiene sentido continuar con la técnica o centrarnos en el trabajo activo.'
					},
					{
						q: '¿En qué se diferencia de la punción seca?',
						a: 'Aunque ambas emplean una aguja fina, la punción seca actúa sobre puntos gatillo del músculo sin corriente, mientras que la neuromodulación percutánea combina la guía ecográfica con una corriente suave orientada al sistema nervioso periférico.'
					},
					{
						q: '¿Dónde se realiza la neuromodulación?',
						a: 'En la consulta de Laguntza Fisioterapia, en Zubitxo Plaza 3, Urnieta, cerca de Hernani, Andoain, Lasarte-Oria y Donostia. Se atiende con cita previa.'
					}
				],
				card: 'Neuromodulación percutánea ecoguiada para regular el dolor y apoyar el control neuromuscular.'
			},
			eu: {
				seoTitle: 'Neuromodulazioa Urnietan, Gipuzkoan | Laguntza Fisioterapia',
				seoDescription:
					'Ekografia bidez gidatutako neuromodulazio perkutaneoa Urnietan, fisioterapeuta elkargokide eta fisioterapia inbaditzaileko masterdunarekin. Hernani, Andoain eta Donostiatik gertu.',
				label: 'Neuromodulazioa',
				heroTitle: 'Neuromodulazioa Gipuzkoan',
				heroSubtitle:
					'Ekografia bidez gidatutako neuromodulazio perkutaneoa Urnietan, mina modulatzeko eta kontrol neuromuskularra lantzeko',
				imageAlt:
					'Neuromodulazio perkutaneoaren aplikazioa elektroestimulazioarekin Laguntza Fisioterapian, Urnietan',
				introAlt: 'Laguntza Fisioterapiako tratamendu-gela Urnietan, Gipuzkoan',
				whatIsTitle: 'Zer da neuromodulazio perkutaneoa?',
				whatIsText:
					'Neuromodulazio perkutaneoa fisioterapia inbaditzaileko teknika bat da: ekografia muskuloeskeletikoaren laguntzaz, orratz fin baten bidez korronte elektriko leun eta kontrolatu bat aplikatzen da nerbio periferiko baten edo puntu motor baten inguruan. Minaren seinalea modulatzeko eta kontrol neuromuskularra errazteko erabiltzen da.',
				detailText:
					'Ez da tratamendu isolatu bat, ezta kasu guztietarako balio duen aukera ere. Banakako plan baten barruan planteatzen dut, normalean terapia manualarekin eta ariketa terapeutikoarekin uztartuta, eta balorazio klinikoak zein ekografia bidezko azterketak zure kasuan zentzua duela erakusten dutenean bakarrik. Orratzik edo korronterik nahi ez baduzu, beste aukera bat hautatuko dugu.',
				sessionTitle: 'Nolakoa da neuromodulazio saio bat',
				session: [
					{
						title: 'Balorazio klinikoa',
						text: 'Zure sintomez, aurrekariez eta botikez hitz egiten dugu. Mugimendua, sentikortasuna eta inplikatutako egiturak aztertzen ditut, ekografia muskuloeskeletikoaren laguntzaz.'
					},
					{
						title: 'Azalpena eta baimena',
						text: 'Urratsez urrats azaltzen dizut zer egingo dudan, korrontearekin zer sentsazio nabari dezakezun eta zer alternatiba dauden. Zure baimenarekin bakarrik aplikatzen dut.'
					},
					{
						title: 'Aplikazio ekogidatua',
						text: 'Erabilera bakarreko orratz esterilekin eta ekografoaren kontrolpean, orratza egitura egokiaren inguruan jarri eta zure erosotasunera egokitutako intentsitate baxuko korrontea aplikatzen dut.'
					},
					{
						title: 'Jarraipena eta ariketa',
						text: 'Amaitzean zure erantzuna baloratzen dugu, eta saioen artean lana sendotzeko jarraibide eta ariketa egokituak adosten ditugu.'
					}
				],
				forWhomTitle: 'Noiz izan dezake zentzua?',
				forWhom: [
					{
						title: 'Min iraunkorra edo neuropatikoa',
						text: 'Balorazioak nerbio-sentikortasuna edo denboran luzatzen den mina erakusten duenean, ziatika edo nerbio-narritadurak kasu.'
					},
					{
						title: 'Tendinopatiak eta gainkargak',
						text: 'Sorbaldan, ukondoan, belaunean edo Akilesen tendoian, indar-lan progresiboa hobeto jasateko laguntza gisa.'
					},
					{
						title: 'Kontrol neuromuskularra',
						text: 'Lesio edo ebakuntza baten ondoren muskulu batek ahultasuna edo inhibizioa duenean eta aktibatzea kostatzen denean.'
					},
					{
						title: 'Nerbio-harrapaketak eta zurruntasuna',
						text: 'Nerbio-ibilbideekin edo mugikortasun-murrizketekin lotutako ondoezetan, beti azterketa baten ondoren.'
					}
				],
				goalsTitle: 'Zer bilatzen dugu',
				goals: [
					'Kaltetutako gunean sentikortasuna eta mina modulatzea',
					'Muskuluen aktibazioa eta kontrola erraztea',
					'Mugimenduarekiko eta kargarekiko tolerantzia hobetzea',
					'Ariketa terapeutikoa eta terapia manuala osatzea',
					'Erantzuna baloratzea aplikazio berriak erabaki aurretik'
				],
				safetyTitle: 'Segurtasuna eta kontraindikazioak',
				safety: [
					'Neuromodulazio perkutaneoa fisioterapia inbaditzaileko osasun-prozedura bat da. Fisioterapeuta elkargokidea naiz (COFPV 3618), Fisioterapia Inbaditzaileko Masterra dut, eta kontsultan ekografia muskuloeskeletikoa erabiltzen dut aplikazioa gidatzeko.',
					'Ez da pertsona guztientzat egokia. Esan iezadazu taupada-markagailurik edo beste gailu elektroniko inplantaturik baduzu, antikoagulanteak hartzen badituzu, haurdun bazaude, orratzei beldurra badiezu, metalei alergia baduzu edo infekzio aktiboren bat baduzu. Egoera horietan komeni den baloratuko dugu, edo teknika ez-inbaditzaileekin lan egingo dugu.'
				],
				faqTitle: 'Neuromodulazioari buruzko ohiko galderak',
				faq: [
					{
						q: 'Mingarria al da tratamendua?',
						a: 'Ondo jasateko modukoa izatea bilatzen da. Aplikazioan inurridura leun bat edo muskuluaren uzkurdura erritmiko txiki bat nabaritu ohi da. Intentsitatea uneoro egokitzen dut zure erosotasunera.'
					},
					{
						q: 'Zenbat saio behar izaten dira?',
						a: 'Arazoaren jatorriaren eta zure erantzunaren araberakoa da. Lehen saioen ondoren minaren eta funtzioaren bilakaera berrikusten dugu, teknikarekin jarraitzea edo lan aktiboan zentratzea komeni den erabakitzeko.'
					},
					{
						q: 'Zertan bereizten da puntzio lehorretik?',
						a: 'Biek orratz fin bat erabiltzen duten arren, puntzio lehorrak muskuluko gatillo-puntuetan lan egiten du korronterik gabe; neuromodulazio perkutaneoak, berriz, ekografia-gida eta nerbio-sistema periferikora bideratutako korronte leun bat uztartzen ditu.'
					},
					{
						q: 'Non egiten da neuromodulazioa?',
						a: 'Laguntza Fisioterapiako kontsultan, Urnietako Zubitxo Plaza 3an, Hernani, Andoain, Lasarte-Oria eta Donostiatik gertu. Aldez aurreko hitzorduarekin artatzen da.'
					}
				],
				card: 'Ekografia bidez gidatutako neuromodulazio perkutaneoa, mina modulatzeko eta kontrol neuromuskularra laguntzeko.'
			}
		}
	}
];
