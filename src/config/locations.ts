import type { Langs } from '@i18n/ui';

export type MunicipalitySlug =
	'hernani' | 'andoain' | 'lasarte-oria' | 'donostia';

export type MunicipalityFaq = {
	q: string;
	a: string;
};

export type MunicipalityCopy = {
	name: string;
	shortName: string;
	seoTitle: string;
	seoDescription: string;
	kicker: string;
	heroTitle: string;
	heroIntro: string;
	imageAlt: string;
	accessEyebrow: string;
	accessTitle: string;
	drivingTitle: string;
	drivingText: string;
	parkingNote: string;
	transitTitle: string;
	transitText: string;
	scheduleNote: string;
	servicesEyebrow: string;
	servicesTitle: string;
	faqEyebrow: string;
	faqTitle: string;
	faqs: MunicipalityFaq[];
	whatsappMessage: string;
};

export type Municipality = {
	slug: MunicipalitySlug;
	distanceKm: number;
	driveMinutes: string;
	copy: Record<Langs, MunicipalityCopy>;
};

export const MUNICIPALITIES: Municipality[] = [
	{
		slug: 'hernani',
		distanceKm: 3,
		driveMinutes: '5 min',
		copy: {
			es: {
				name: 'Hernani',
				shortName: 'Hernani',
				seoTitle:
					'Fisioterapia cerca de Hernani, en Urnieta | Laguntza Fisioterapia',
				seoDescription:
					'Consulta de fisioterapia, terapia manual y osteopatía en Zubitxo Plaza 3, Urnieta, a 5 minutos de Hernani. Aparcamiento sin OTA, Lurraldebus y Cercanías.',
				kicker: 'FISIOTERAPIA · A 3 KM DE HERNANI',
				heroTitle: 'Fisioterapia cerca de Hernani, en Urnieta',
				heroIntro:
					'Soy Jokin Ramos y te atiendo de forma individual en mi consulta de Zubitxo Plaza 3, Bajo 2, en Urnieta. Si vives o trabajas en Hernani, estás a solo 5 minutos en coche o una parada de tren, en un espacio tranquilo y sin prisas.',
				imageAlt:
					'Sala de tratamiento de Laguntza Fisioterapia en Zubitxo Plaza 3, Urnieta, a pocos minutos de Hernani',
				accessEyebrow: 'ACCESO DESDE HERNANI',
				accessTitle: 'Cómo llegar desde Hernani',
				drivingTitle: 'En coche · 5 min por la GI-2132',
				drivingText:
					'Desde el centro de Hernani o el barrio de Elizatxo solo tienes que tomar la GI-2132 dirección Urnieta (3 km en llano). Llegas directo al casco urbano hasta Zubitxo Plaza 3, Bajo 2.',
				parkingNote:
					'En los alrededores de Zubitxo Plaza y la calle Idiazabal dispones de aparcamiento gratuito y sin OTA, a pocos metros de la puerta.',
				transitTitle: 'Transporte público · Lurraldebus y Renfe C1',
				transitText:
					'Las líneas BU12 y BU13 de Lurraldebus conectan Hernani con el centro de Urnieta con gran frecuencia. Si prefieres tren, la línea C1 de Renfe Cercanías tarda apenas unos minutos desde Hernani Centro hasta la estación de Urnieta, a menos de 10 minutos a pie de la consulta.',
				scheduleNote:
					'Horario: lunes a viernes con cita previa (mañanas y tardes según día)',
				servicesEyebrow: 'SERVICIOS',
				servicesTitle: 'Tratamientos habituales en consulta',
				faqEyebrow: 'DUDAS FRECUENTES',
				faqTitle: 'Preguntas frecuentes si vienes desde Hernani',
				faqs: [
					{
						q: '¿Está la consulta en Hernani o en Urnieta?',
						a: 'La consulta está en Urnieta, en Zubitxo Plaza 3, Bajo 2 (20130 Urnieta), no en Hernani. Al estar a solo 3 km por la GI-2132, muchos vecinos de Hernani vienen en cinco minutos y aparcan junto a la plaza sin zona azul.'
					},
					{
						q: '¿Es fácil aparcar cerca de Zubitxo Plaza si voy en coche desde Hernani?',
						a: 'Sí. A diferencia del centro de Hernani, alrededor de Zubitxo Plaza y en las calles cercanas de Urnieta hay aparcamiento gratuito sin OTA, lo que facilita llegar puntual a la sesión.'
					},
					{
						q: '¿Puedo acudir en autobús o tren desde Hernani?',
						a: 'Sí. Puedes subir en las líneas BU12 o BU13 de Lurraldebus, que paran en el centro de Urnieta, o coger Renfe Cercanías C1 desde Hernani Centro hasta la estación de Urnieta y caminar unos minutos hasta Zubitxo Plaza.'
					}
				],
				whatsappMessage:
					'Hola Jokin, te escribo desde Hernani y me gustaría pedir cita en la consulta de Urnieta.'
			},
			eu: {
				name: 'Hernani',
				shortName: 'Hernani',
				seoTitle:
					'Fisioterapia Hernanitik gertu, Urnietan | Laguntza Fisioterapia',
				seoDescription:
					'Fisioterapia, terapia manuala eta osteopatia kontsulta Urnietako Zubitxo Plaza 3an, Hernanitik 5 minutura. Doako aparkalekua, Lurraldebus eta Renfe C1.',
				kicker: 'FISIOTERAPIA · HERNANITIK 3 KM-RA',
				heroTitle: 'Fisioterapia Hernanitik gertu, Urnietan',
				heroIntro:
					'Jokin Ramos naiz, eta banakako arreta eskaintzen dut nire Urnietako kontsultan, Zubitxo Plaza 3an (2. etxabea). Hernanin bizi edo lan egiten baduzu, 5 minutura zaude autoz edo geltoki bakarrera trenez, presarik gabeko espazio lasai batean.',
				imageAlt:
					'Laguntza Fisioterapiako tratamendu gela Urnietako Zubitxo Plaza 3an, Hernanitik minutu gutxira',
				accessEyebrow: 'HERNANITIK IRISTEKO',
				accessTitle: 'Nola iritsi Hernanitik',
				drivingTitle: 'Autoz · 5 min GI-2132 errepidetik',
				drivingText:
					'Hernaniko erdigunetik edo Elizatxotik GI-2132 errepidea hartuta 3 kilometro besterik ez daude Urnietara. Zuzenean iritsiko zara herriaren erdigunera, Zubitxo Plaza 3ra (2. etxabea).',
				parkingNote:
					'Zubitxo Plazaren inguruan eta Idiazabal kalean doako aparkalekua duzu, TAOrik gabe, kontsultako atetik metro gutxira.',
				transitTitle: 'Garraio publikoa · Lurraldebus eta Renfe C1',
				transitText:
					'Lurraldebuseko BU12 eta BU13 lineek maiztasun handiz lotzen dituzte Hernani eta Urnietako erdigunea. Trena nahiago baduzu, Renfe Aldirietako C1 lineak geltoki bakarra du Hernani Erdigunetik Urnietako geltokira, eta handik oinez 10 minutu baino gutxiago dago kontsultara.',
				scheduleNote:
					'Ordutegia: astelehenetik ostiralera, aldez aurreko hitzorduarekin',
				servicesEyebrow: 'ZERBITZUAK',
				servicesTitle: 'Kontsultako ohiko tratamenduak',
				faqEyebrow: 'OHIKO ZALANTZAK',
				faqTitle: 'Hernanitik bazatoz, ohiko galderak',
				faqs: [
					{
						q: 'Kontsulta Hernanin dago ala Urnietan?',
						a: 'Kontsulta Urnietan dago, Zubitxo Plaza 3an (2. etxabea, 20130 Urnieta), ez Hernanin. GI-2132 errepidetik 3 kilometrora dagoenez, Hernaniko bizilagun asko bost minututan iristen dira.'
					},
					{
						q: 'Erraza da Zubitxo Plaza inguruan aparkatzea Hernanitik autoz etorriz gero?',
						a: 'Bai. Zubitxo Plazaren inguruan eta ondoko kaleetan doako aparkalekua dago, TAOrik gabe, eta normalean kontsultatik oso gertu utz dezakezu autoa.'
					},
					{
						q: 'Autobusez edo trenez etor naiteke Hernanitik?',
						a: 'Bai. Lurraldebuseko BU12 eta BU13 lineek Urnietako erdigunean uzten zaituzte, eta Renfe C1 trenak Hernani Erdigunetik Urnietako geltokira eramaten zaitu minutu gutxitan.'
					}
				],
				whatsappMessage:
					'Kaixo Jokin, Hernanitik idazten dizut eta Urnietako kontsultan hitzordua hartu nahiko nuke.'
			}
		}
	},
	{
		slug: 'andoain',
		distanceKm: 4,
		driveMinutes: '6 min',
		copy: {
			es: {
				name: 'Andoain',
				shortName: 'Andoain',
				seoTitle:
					'Fisioterapia cerca de Andoain, en Urnieta | Laguntza Fisioterapia',
				seoDescription:
					'Fisioterapia, osteopatía y rehabilitación en Zubitxo Plaza 3, Urnieta, a 6 minutos de Andoain por la GI-2132. Aparcamiento gratuito, Lurraldebus y Renfe C1.',
				kicker: 'FISIOTERAPIA · A 4 KM DE ANDOAIN',
				heroTitle: 'Fisioterapia cerca de Andoain, en Urnieta',
				heroIntro:
					'Soy Jokin Ramos y paso consulta en Zubitxo Plaza 3, Bajo 2, en Urnieta, el municipio vecino justo al norte de Andoain. Te ofrezco valoración y seguimiento individualizado para dolor de espalda, lesiones deportivas o recuperación funcional, a 6 minutos de casa.',
				imageAlt:
					'Consulta de Laguntza Fisioterapia en Urnieta, a 6 minutos de Andoain',
				accessEyebrow: 'ACCESO DESDE ANDOAIN',
				accessTitle: 'Cómo llegar desde Andoain',
				drivingTitle: 'En coche · 6 min por la GI-2132 o N-I',
				drivingText:
					'Desde Kale Nagusia, Goikoplaza o Kaletxiki sales hacia el norte por la GI-2132 (o enlace de la N-I dirección Urnieta). En 4 kilómetros llegas al centro de Urnieta y a Zubitxo Plaza 3, Bajo 2.',
				parkingNote:
					'Junto a Zubitxo Plaza y en el entorno de la plaza San Juan puedes aparcar de forma gratuita y sin límite de OTA.',
				transitTitle: 'Transporte público · Lurraldebus y Renfe C1',
				transitText:
					'Las líneas BU12 y BU13 de Lurraldebus enlazan Andoain con Urnieta durante toda la jornada. También dispones de Renfe Cercanías C1 desde Andoain Centro o Andoain hasta la estación de Urnieta, situada a un paseo llano de unos 8 minutos hasta la consulta.',
				scheduleNote:
					'Horario: lunes a viernes con cita previa (opción de tardes lunes, miércoles y viernes)',
				servicesEyebrow: 'SERVICIOS',
				servicesTitle: 'Tratamientos habituales en consulta',
				faqEyebrow: 'DUDAS FRECUENTES',
				faqTitle: 'Preguntas frecuentes si vienes desde Andoain',
				faqs: [
					{
						q: '¿Tiene consulta Laguntza Fisioterapia en Andoain?',
						a: 'No, mi única consulta está en Urnieta, en Zubitxo Plaza 3, Bajo 2 (20130 Urnieta). Está a solo 4 km de Andoain, por lo que puedes desplazarte en unos 6 minutos en coche o una parada de Cercanías.'
					},
					{
						q: '¿Qué horario hay si trabajo en Andoain o alrededores?',
						a: 'Atiendo con cita previa de lunes a viernes: mañanas de lunes a jueves (08:00–13:30), tardes los lunes y miércoles (19:30–21:30) y viernes por la tarde (15:00–21:30), para que puedas cuadrar la sesión fuera del horario laboral.'
					},
					{
						q: '¿Cuál es la mejor forma de llegar en transporte público desde Andoain?',
						a: 'Tanto el tren Renfe C1 (una sola parada desde Andoain Centro hasta Urnieta) como los autobuses BU12 y BU13 de Lurraldebus te dejan a pocos minutos a pie de Zubitxo Plaza.'
					}
				],
				whatsappMessage:
					'Hola Jokin, te escribo desde Andoain y me gustaría pedir cita en la consulta de Urnieta.'
			},
			eu: {
				name: 'Andoain',
				shortName: 'Andoain',
				seoTitle:
					'Fisioterapia Andoaindik gertu, Urnietan | Laguntza Fisioterapia',
				seoDescription:
					'Fisioterapia, osteopatia eta errehabilitazioa Urnietako Zubitxo Plaza 3an, Andoaindik 6 minutura. Doako aparkalekua, Lurraldebus BU12/BU13 eta Renfe C1.',
				kicker: 'FISIOTERAPIA · ANDOAINDIK 4 KM-RA',
				heroTitle: 'Fisioterapia Andoaindik gertu, Urnietan',
				heroIntro:
					'Jokin Ramos naiz, eta Urnietako Zubitxo Plaza 3an (2. etxabea) dut kontsulta, Andoainen ondoko herrian. Bizkarreko minerako, kirol-lesioetarako edo errehabilitaziorako banakako balorazioa eta jarraipena eskaintzen dizut, Andoaindik 6 minutura.',
				imageAlt:
					'Laguntza Fisioterapiaren kontsulta Urnietan, Andoaindik 6 minutura',
				accessEyebrow: 'ANDOAINDIK IRISTEKO',
				accessTitle: 'Nola iritsi Andoaindik',
				drivingTitle: 'Autoz · 6 min GI-2132 edo N-I bidetik',
				drivingText:
					'Kale Nagusitik, Goikoplazatik edo Kaletxikitik iparralderantz hartuta, GI-2132 errepidetik (edo N-I lotunetik Urnieta norabidean) 4 kilometro besterik ez daude Zubitxo Plaza 3ra (2. etxabea).',
				parkingNote:
					'Zubitxo Plazaren ondoan eta San Juan plazaren inguruan doako aparkalekua duzu, TAO mugarik gabe.',
				transitTitle: 'Garraio publikoa · Lurraldebus eta Renfe C1',
				transitText:
					'Lurraldebuseko BU12 eta BU13 lineek egun osoan lotzen dituzte Andoain eta Urnieta. Gainera, Renfe Aldirietako C1 trenak geltoki bakarra du Andoain Erdigunetik Urnietako geltokira, eta handik 8 minutu inguruko paseoa dago kontsultara.',
				scheduleNote:
					'Ordutegia: astelehenetik ostiralera, aldez aurreko hitzorduarekin (arratsaldeko txandak astelehen, asteazken eta ostiraletan)',
				servicesEyebrow: 'ZERBITZUAK',
				servicesTitle: 'Kontsultako ohiko tratamenduak',
				faqEyebrow: 'OHIKO ZALANTZAK',
				faqTitle: 'Andoaindik bazatoz, ohiko galderak',
				faqs: [
					{
						q: 'Laguntza Fisioterapiak badu kontsultarik Andoainen?',
						a: 'Ez, nire kontsulta bakarra Urnietan dago, Zubitxo Plaza 3an (2. etxabea, 20130 Urnieta). Andoaindik 4 kilometrora dagoenez, 6 minututan irits zaitezke autoz edo geltoki bakarrean trenez.'
					},
					{
						q: 'Zer ordutegi dago Andoainen edo inguruan lan egiten badut?',
						a: 'Aldez aurreko hitzorduarekin artatzen dut astelehenetik ostiralera: goizak astelehenetik ostegunera (08:00–13:30), arratsaldeak astelehen eta asteazkenetan (19:30–21:30) eta ostiral arratsaldean (15:00–21:30).'
					},
					{
						q: 'Zein da garraio publikoan etortzeko modurik erosoena Andoaindik?',
						a: 'Renfe C1 trenak (geltoki bakarra Andoain Erdigunetik Urnietara) zein Lurraldebuseko BU12 eta BU13 autobusek Zubitxo Plazatik minutu gutxira uzten zaituzte.'
					}
				],
				whatsappMessage:
					'Kaixo Jokin, Andoaindik idazten dizut eta Urnietako kontsultan hitzordua hartu nahiko nuke.'
			}
		}
	},
	{
		slug: 'lasarte-oria',
		distanceKm: 6,
		driveMinutes: '9 min',
		copy: {
			es: {
				name: 'Lasarte-Oria',
				shortName: 'Lasarte-Oria',
				seoTitle:
					'Fisioterapia cerca de Lasarte-Oria, en Urnieta | Laguntza Fisioterapia',
				seoDescription:
					'Fisioterapia, terapia manual y punción seca en Zubitxo Plaza 3, Urnieta, a menos de 10 minutos de Lasarte-Oria. Acceso directo en coche y autobús Lurraldebus BU07.',
				kicker: 'FISIOTERAPIA · A 6 KM DE LASARTE-ORIA',
				heroTitle: 'Fisioterapia cerca de Lasarte-Oria, en Urnieta',
				heroIntro:
					'Soy Jokin Ramos y te recibo en mi consulta de Zubitxo Plaza 3, Bajo 2, en Urnieta. Desde Lasarte-Oria llegas en menos de 10 minutos en coche o en autobús directo, con sesiones centradas en escucharte, valorar tu lesión y trabajar a tu ritmo.',
				imageAlt:
					'Sala de fisioterapia de Laguntza en Zubitxo Plaza 3, Urnieta, cerca de Lasarte-Oria',
				accessEyebrow: 'ACCESO DESDE LASARTE-ORIA',
				accessTitle: 'Cómo llegar desde Lasarte-Oria',
				drivingTitle: 'En coche · 8–10 min por la A-15 o GI-2132',
				drivingText:
					'Desde el centro de Lasarte-Oria o la zona de Oria puedes tomar el enlace hacia la A-15 / GI-2132 dirección Urnieta. En unos 6 kilómetros llegas cómodamente al centro de Urnieta y a Zubitxo Plaza 3, Bajo 2.',
				parkingNote:
					'A diferencia del centro de Lasarte-Oria, junto a Zubitxo Plaza encontrarás aparcamiento libre y sin parquímetro para acudir sin dar vueltas.',
				transitTitle: 'Transporte público · Lurraldebus BU07',
				transitText:
					'La línea BU07 de Lurraldebus conecta directamente Lasarte-Oria con Urnieta y para en el núcleo urbano, a pocos minutos caminando de Zubitxo Plaza. Ten en cuenta que Lasarte-Oria no tiene tren directo de Cercanías a Urnieta, por lo que el autobús BU07 o el coche son las opciones más prácticas.',
				scheduleNote:
					'Horario: lunes a viernes con cita previa en consulta individual',
				servicesEyebrow: 'SERVICIOS',
				servicesTitle: 'Tratamientos habituales en consulta',
				faqEyebrow: 'DUDAS FRECUENTES',
				faqTitle: 'Preguntas frecuentes si vienes desde Lasarte-Oria',
				faqs: [
					{
						q: '¿Dónde está exactamente la consulta si salgo desde Lasarte-Oria?',
						a: 'La consulta está en Urnieta, en Zubitxo Plaza 3, Bajo 2 (20130 Urnieta), a unos 6 km de Lasarte-Oria. No dispongo de clínica en Lasarte-Oria, pero el trayecto en coche lleva entre 8 y 10 minutos.'
					},
					{
						q: '¿Hay autobús directo desde Lasarte-Oria hasta Urnieta?',
						a: 'Sí, la línea BU07 de Lurraldebus enlaza Lasarte-Oria con Urnieta sin necesidad de transbordo y te deja a pocos minutos a pie de Zubitxo Plaza.'
					},
					{
						q: '¿Necesito volante médico o seguro privado para pedir cita?',
						a: 'No necesitas volante médico para venir a consulta. Si tienes informes, resonancias o pruebas previas, tráelos el primer día para tenerlos en cuenta durante la valoración.'
					}
				],
				whatsappMessage:
					'Hola Jokin, te escribo desde Lasarte-Oria y me gustaría pedir cita en la consulta de Urnieta.'
			},
			eu: {
				name: 'Lasarte-Oria',
				shortName: 'Lasarte-Oria',
				seoTitle:
					'Fisioterapia Lasarte-Oriatik gertu, Urnietan | Laguntza Fisioterapia',
				seoDescription:
					'Fisioterapia, terapia manuala eta puntzio lehorra Urnietako Zubitxo Plaza 3an, Lasarte-Oriatik 10 minutu baino gutxiagora. Doako aparkalekua eta Lurraldebus BU07.',
				kicker: 'FISIOTERAPIA · LASARTE-ORIATIK 6 KM-RA',
				heroTitle: 'Fisioterapia Lasarte-Oriatik gertu, Urnietan',
				heroIntro:
					'Jokin Ramos naiz, eta Urnietako Zubitxo Plaza 3an (2. etxabea) hartzen zaitut nire kontsultan. Lasarte-Oriatik 10 minutu baino gutxiagoan iritsiko zara autoz edo autobus zuzenean, zure egoera lasai entzun eta zure erritmoan lan egiteko.',
				imageAlt:
					'Laguntza Fisioterapiako gela Urnietako Zubitxo Plaza 3an, Lasarte-Oriatik gertu',
				accessEyebrow: 'LASARTE-ORIATIK IRISTEKO',
				accessTitle: 'Nola iritsi Lasarte-Oriatik',
				drivingTitle: 'Autoz · 8–10 min A-15 edo GI-2132 bidetik',
				drivingText:
					'Lasarte-Oriako erdigunetik edo Oriatik A-15 / GI-2132 lotunea hartuta Urnieta norabidean, 6 kilometro inguruan iritsiko zara Urnietako erdigunera, Zubitxo Plaza 3ra (2. etxabea).',
				parkingNote:
					'Zubitxo Plazaren inguruan doako aparkalekua dago, TAOrik gabe, bueltaka ibili gabe aparkatu ahal izateko.',
				transitTitle: 'Garraio publikoa · Lurraldebus BU07',
				transitText:
					'Lurraldebuseko BU07 lineak zuzenean lotzen ditu Lasarte-Oria eta Urnieta, eta herriaren erdigunean uzten zaitu, Zubitxo Plazatik oinez minutu gutxira. Lasarte-Oriatik ez dago Renfe tren zuzenik Urnietara; beraz, BU07 autobusa edo autoa dira aukerarik erosoenak.',
				scheduleNote:
					'Ordutegia: astelehenetik ostiralera, aldez aurreko hitzorduarekin',
				servicesEyebrow: 'ZERBITZUAK',
				servicesTitle: 'Kontsultako ohiko tratamenduak',
				faqEyebrow: 'OHIKO ZALANTZAK',
				faqTitle: 'Lasarte-Oriatik bazatoz, ohiko galderak',
				faqs: [
					{
						q: 'Non dago zehazki kontsulta Lasarte-Oriatik abiatuta?',
						a: 'Kontsulta Urnietan dago, Zubitxo Plaza 3an (2. etxabea, 20130 Urnieta), Lasarte-Oriatik 6 kilometro ingurura. Ez dago kontsultarik Lasarte-Orian bertan, baina autoz 8–10 minutuko bidea da.'
					},
					{
						q: 'Badago autobus zuzenik Lasarte-Oriatik Urnietara?',
						a: 'Bai, Lurraldebuseko BU07 lineak zuzenean lotzen ditu Lasarte-Oria eta Urnieta, aldaketarik gabe, eta Zubitxo Plazatik minutu gutxira uzten zaitu.'
					},
					{
						q: 'Medikuaren bolantea behar dut hitzordua hartzeko?',
						a: 'Ez duzu medikuaren bolanterik behar. Aurretiko txostenak edo probak badituzu, ekarri lehen saiora balorazioan kontuan har ditzagun.'
					}
				],
				whatsappMessage:
					'Kaixo Jokin, Lasarte-Oriatik idazten dizut eta Urnietako kontsultan hitzordua hartu nahiko nuke.'
			}
		}
	},
	{
		slug: 'donostia',
		distanceKm: 10,
		driveMinutes: '12–15 min',
		copy: {
			es: {
				name: 'Donostia-San Sebastián',
				shortName: 'Donostia',
				seoTitle:
					'Fisioterapia cerca de Donostia, en Urnieta | Laguntza Fisioterapia',
				seoDescription:
					'Consulta de fisioterapia y osteopatía en Zubitxo Plaza 3, Urnieta, a 12 minutos de Donostia-San Sebastián. Aparcamiento gratuito sin OTA, Lurraldebus BU12 y Renfe C1.',
				kicker: 'FISIOTERAPIA · A 10 KM DE DONOSTIA',
				heroTitle: 'Fisioterapia cerca de Donostia, en Urnieta',
				heroIntro:
					'Soy Jokin Ramos y te atiendo en Zubitxo Plaza 3, Bajo 2, en Urnieta, a apenas 12–15 minutos de Donostia-San Sebastián. Una consulta individual, sin prisas y con aparcamiento gratuito a la puerta, muy bien comunicada por la Autovía del Urumea, Lurraldebus y Cercanías.',
				imageAlt:
					'Sala de tratamiento de Laguntza Fisioterapia en Urnieta, a 12 minutos de Donostia',
				accessEyebrow: 'ACCESO DESDE DONOSTIA',
				accessTitle: 'Cómo llegar desde Donostia-San Sebastián',
				drivingTitle: 'En coche · 12–15 min por la GI-131 (Autovía del Urumea)',
				drivingText:
					'Desde Amara, Loiola, Martutene o el centro de Donostia tomas la Autovía del Urumea (GI-131) en dirección Urnieta/Andoain. En 10 kilómetros entras al centro de Urnieta hasta Zubitxo Plaza 3, Bajo 2.',
				parkingNote:
					'Sin OTA ni problemas para estacionar: alrededor de Zubitxo Plaza puedes aparcar gratis, algo muy valorado por quienes vienen desde Donostia.',
				transitTitle: 'Transporte público · Renfe C1 y Lurraldebus BU12',
				transitText:
					'La línea C1 de Renfe Cercanías sale de la Estación del Norte de Donostia (con paradas en Loiola y Martutene) y llega a Urnieta en unos 12 minutos. También cuentas con el autobús Lurraldebus BU12 desde el centro y Amara hasta el casco urbano de Urnieta.',
				scheduleNote:
					'Horario: lunes a viernes con cita previa (mañanas y horario ampliado hasta las 21:30 lunes, miércoles y viernes)',
				servicesEyebrow: 'SERVICIOS',
				servicesTitle: 'Tratamientos habituales en consulta',
				faqEyebrow: 'DUDAS FRECUENTES',
				faqTitle: 'Preguntas frecuentes si vienes desde Donostia',
				faqs: [
					{
						q: '¿Está la clínica en Donostia o en Urnieta?',
						a: 'La clínica está en Urnieta, en Zubitxo Plaza 3, Bajo 2 (20130 Urnieta), no en Donostia capital. Muchos pacientes de Amara, Loiola, Antiguo o Gros vienen por la comodidad de llegar en 12–15 minutos y aparcar gratis junto a la puerta.'
					},
					{
						q: '¿Cuánto se tarda en tren desde la estación de Donostia hasta Urnieta?',
						a: 'El tren de Renfe Cercanías C1 tarda unos 12 minutos desde la Estación del Norte de Donostia hasta Urnieta. Desde la estación hasta Zubitxo Plaza 3 hay un paseo de menos de 10 minutos.'
					},
					{
						q: '¿Ofreces citas por la tarde para ir después de trabajar en Donostia?',
						a: 'Sí. Los lunes y miércoles atiendo también de 19:30 a 21:30, y los viernes de 15:00 a 21:30, además de las mañanas de lunes a jueves (08:00–13:30), siempre con cita previa.'
					}
				],
				whatsappMessage:
					'Hola Jokin, te escribo desde Donostia y me gustaría pedir cita en la consulta de Urnieta.'
			},
			eu: {
				name: 'Donostia',
				shortName: 'Donostia',
				seoTitle:
					'Fisioterapia Donostiatik gertu, Urnietan | Laguntza Fisioterapia',
				seoDescription:
					'Fisioterapia eta osteopatia kontsulta Urnietako Zubitxo Plaza 3an, Donostiatik 12 minutura. Doako aparkalekua TAOrik gabe, Lurraldebus BU12 eta Renfe C1.',
				kicker: 'FISIOTERAPIA · DONOSTIATIK 10 KM-RA',
				heroTitle: 'Fisioterapia Donostiatik gertu, Urnietan',
				heroIntro:
					'Jokin Ramos naiz, eta Urnietako Zubitxo Plaza 3an (2. etxabea) hartzen zaitut, Donostiatik 12–15 minutura. Banakako kontsulta lasaia, atarian doako aparkalekuarekin, eta Urumeako Autobidetik, Lurraldebusez zein Renfe C1 trenez oso ondo komunikatua.',
				imageAlt:
					'Laguntza Fisioterapiako tratamendu gela Urnietan, Donostiatik 12 minutura',
				accessEyebrow: 'DONOSTIATIK IRISTEKO',
				accessTitle: 'Nola iritsi Donostiatik',
				drivingTitle: 'Autoz · 12–15 min GI-131 (Urumeako Autobidea)',
				drivingText:
					'Amaratik, Loiolatik, Martutenetik edo Donostiako erdigunetik Urumeako Autobidea (GI-131) hartuta Urnieta/Andoain norabidean, 10 kilometroan iritsiko zara Urnietako Zubitxo Plaza 3ra (2. etxabea).',
				parkingNote:
					'TAOrik eta aparkatzeko buruhausterik gabe: Zubitxo Plazaren inguruan doan aparka dezakezu, Donostiatik datozenek asko eskertzen duten abantaila.',
				transitTitle: 'Garraio publikoa · Renfe C1 eta Lurraldebus BU12',
				transitText:
					'Renfe Aldirietako C1 trena Donostiako Iparraldeko Geltokitik ateratzen da (Loiolan eta Martutenen geldialdiekin) eta 12 minutu inguruan iristen da Urnietara. Lurraldebuseko BU12 autobusak ere lotzen ditu Donostiako erdigunea eta Amara Urnietako herrigunearekin.',
				scheduleNote:
					'Ordutegia: astelehenetik ostiralera, aldez aurreko hitzorduarekin (21:30 arte astelehen, asteazken eta ostiraletan)',
				servicesEyebrow: 'ZERBITZUAK',
				servicesTitle: 'Kontsultako ohiko tratamenduak',
				faqEyebrow: 'OHIKO ZALANTZAK',
				faqTitle: 'Donostiatik bazatoz, ohiko galderak',
				faqs: [
					{
						q: 'Kontsulta Donostian dago ala Urnietan?',
						a: 'Kontsulta Urnietan dago, Zubitxo Plaza 3an (2. etxabea, 20130 Urnieta), ez Donostian bertan. Amara, Loiola, Antigua edo Groseko paziente asko etortzen dira 12–15 minututan iritsi eta atarian doan aparkatzeko erosotasunagatik.'
					},
					{
						q: 'Zenbat denbora behar da trenez Donostiako geltokitik Urnietara?',
						a: 'Renfe Aldirietako C1 trenak 12 minutu inguru behar ditu Donostiako Iparraldeko Geltokitik Urnietara. Geltokitik Zubitxo Plaza 3ra 10 minutu baino gutxiago dago oinez.'
					},
					{
						q: 'Arratsaldean hartu daiteke hitzordua Donostian lanetik irten ondoren?',
						a: 'Bai. Astelehen eta asteazkenetan 19:30etik 21:30era ere artatzen dut, eta ostiraletan 15:00etik 21:30era, astelehenetik ostegunerako goizez (08:00–13:30) gain, beti aldez aurreko hitzorduarekin.'
					}
				],
				whatsappMessage:
					'Kaixo Jokin, Donostiatik idazten dizut eta Urnietako kontsultan hitzordua hartu nahiko nuke.'
			}
		}
	}
];

export const CORE_LOCATION_SERVICES = {
	es: [
		{
			slug: 'fisioterapia-gipuzkoa',
			title: 'Fisioterapia',
			description:
				'Valoración y recuperación funcional de dolor lumbar, cervical, hombro y lesiones musculares.'
		},
		{
			slug: 'terapia-manual-gipuzkoa',
			title: 'Terapia manual',
			description:
				'Técnicas manuales específicas para aliviar sobrecargas y recuperar movilidad articular.'
		},
		{
			slug: 'osteopatia-gipuzkoa',
			title: 'Osteopatía',
			description:
				'Abordaje global del cuerpo desde una valoración individual para mejorar tu función y postura.'
		},
		{
			slug: 'rehabilitacion-ejercicio-terapeutico-gipuzkoa',
			title: 'Rehabilitación y ejercicio',
			description:
				'Readaptación progresiva tras lesiones, cirugías o periodos de inactividad para volver con confianza.'
		},
		{
			slug: 'puncion-seca-gipuzkoa',
			title: 'Punción seca',
			description:
				'Tratamiento preciso de puntos gatillo miofasciales cuando la exploración indica componente muscular.'
		},
		{
			slug: 'fisioterapia-deportiva-gipuzkoa',
			title: 'Fisioterapia deportiva',
			description:
				'Seguimiento de lesiones deportivas y vuelta progresiva al entrenamiento, a tu nivel.'
		}
	],
	eu: [
		{
			slug: 'fisioterapia-gipuzkoa',
			title: 'Fisioterapia',
			description:
				'Gerrialdeko, lepoko, sorbaldako minaren eta gihar-lesioen balorazioa eta errekuperazio funtzionala.'
		},
		{
			slug: 'terapia-manual-gipuzkoa',
			title: 'Terapia manuala',
			description:
				'Gainkargak arintzeko eta artikulazioen mugikortasuna berreskuratzeko eskuzko teknika espezifikoak.'
		},
		{
			slug: 'osteopatia-gipuzkoa',
			title: 'Osteopatia',
			description:
				'Gorputzaren ikuspegi globala, banakako baloraziotik abiatuta funtzioa eta jarrera hobetzeko.'
		},
		{
			slug: 'rehabilitacion-ejercicio-terapeutico-gipuzkoa',
			title: 'Errehabilitazioa eta ariketa',
			description:
				'Lesio, ebakuntza edo geldialdi baten ondoren indarra eta konfiantza berreskuratzeko progresioa.'
		},
		{
			slug: 'puncion-seca-gipuzkoa',
			title: 'Puntzio lehorra',
			description:
				'Giharretako gatillo-puntuen tratamendu zehatza, balorazioak osagai muskularra adierazten duenean.'
		},
		{
			slug: 'fisioterapia-deportiva-gipuzkoa',
			title: 'Kirol-fisioterapia',
			description:
				'Kirol-lesioen jarraipena eta entrenamenduetara pausoz pauso itzultzeko laguntza.'
		}
	]
} as const;

export function getMunicipalityBySlug(slug: string): Municipality | undefined {
	return MUNICIPALITIES.find(m => m.slug === slug);
}
