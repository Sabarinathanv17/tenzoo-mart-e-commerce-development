export interface TNDistrict {
  name: string;
  code: string;
  headquarters: string;
  pincodeRange: string;
  defaultPincode: string;
  popularAreas: string[];
}

export const TAMIL_NADU_STATE = "Tamil Nadu";
export const DEFAULT_COUNTRY = "India";

export const TAMIL_NADU_DISTRICTS: TNDistrict[] = [
  {
    name: "Chennai",
    code: "CHN",
    headquarters: "Chennai",
    pincodeRange: "600001 - 600130",
    defaultPincode: "600001",
    popularAreas: [
      "Anna Nagar",
      "T. Nagar",
      "Adyar",
      "Velachery",
      "Mylapore",
      "Guindy",
      "Tambaram",
      "Chromepet",
      "Porur",
      "Nungambakkam",
      "Kilpauk",
      "Royapettah",
      "Besant Nagar",
      "Vadapalani",
      "Perambur",
      "Alwarpet",
      "Sholinganallur (OMR)",
      "Medavakkam",
      "Ambattur",
      "Koyambedu"
    ]
  },
  {
    name: "Coimbatore",
    code: "CBE",
    headquarters: "Coimbatore",
    pincodeRange: "641001 - 641050",
    defaultPincode: "641001",
    popularAreas: [
      "RS Puram",
      "Gandhipuram",
      "Peelamedu",
      "Saibaba Colony",
      "Saravanampatti",
      "Singanallur",
      "Race Course",
      "Vadavalli",
      "Town Hall",
      "Ukkadam",
      "Ganapathy",
      "Thudiyalur",
      "Sulur",
      "Pollachi"
    ]
  },
  {
    name: "Madurai",
    code: "MDU",
    headquarters: "Madurai",
    pincodeRange: "625001 - 625020",
    defaultPincode: "625001",
    popularAreas: [
      "KK Nagar",
      "Anna Nagar",
      "Simmakkal",
      "Goripalayam",
      "Tallakulam",
      "Mattuthavani",
      "Villapuram",
      "Pasumalai",
      "SS Colony",
      "Teppakulam",
      "Thirunagar",
      "Usilampatti"
    ]
  },
  {
    name: "Tiruchirappalli (Trichy)",
    code: "TRY",
    headquarters: "Tiruchirappalli",
    pincodeRange: "620001 - 620026",
    defaultPincode: "620001",
    popularAreas: [
      "Thillai Nagar",
      "Cantonment",
      "Srirangam",
      "KK Nagar",
      "Chatram Bus Stand",
      "Central Bus Stand",
      "Palakkarai",
      "Ponmalai (Golden Rock)",
      "BHEL Township",
      "Lalgudi",
      "Manapparai"
    ]
  },
  {
    name: "Salem",
    code: "SLM",
    headquarters: "Salem",
    pincodeRange: "636001 - 636016",
    defaultPincode: "636001",
    popularAreas: [
      "Fairlands",
      "Hasthampatti",
      "Alagapuram",
      "Four Roads",
      "Suramangalam",
      "Gugai",
      "Ammapet",
      "Junction",
      "Yercaud",
      "Attur",
      "Mettur"
    ]
  },
  {
    name: "Tiruppur",
    code: "TPR",
    headquarters: "Tiruppur",
    pincodeRange: "641601 - 641608",
    defaultPincode: "641601",
    popularAreas: [
      "Kumaran Road",
      "Avinashi Road",
      "Dharapuram Road",
      "Palladam Road",
      "Kangeyam",
      "Udumalaipettai",
      "Veerapandi",
      "Nallur"
    ]
  },
  {
    name: "Erode",
    code: "ERD",
    headquarters: "Erode",
    pincodeRange: "638001 - 638012",
    defaultPincode: "638001",
    popularAreas: [
      "Perundurai Road",
      "Brough Road",
      "Solar",
      "Veerappanchatram",
      "Surampatti",
      "Bhavani",
      "Gobichettipalayam",
      "Sathyamangalam"
    ]
  },
  {
    name: "Tirunelveli",
    code: "TNV",
    headquarters: "Tirunelveli",
    pincodeRange: "627001 - 627012",
    defaultPincode: "627001",
    popularAreas: [
      "Palayamkottai",
      "Tirunelveli Junction",
      "Tirunelveli Town",
      "Vannarpettai",
      "Perumalpuram",
      "Melapalayam",
      "Ambasamudram",
      "Tenkasi Road"
    ]
  },
  {
    name: "Vellore",
    code: "VLR",
    headquarters: "Vellore",
    pincodeRange: "632001 - 632014",
    defaultPincode: "632001",
    popularAreas: [
      "Gandhi Nagar",
      "Katpadi",
      "Sathuvachari",
      "Bagayam (CMC)",
      "Thorapadi",
      "Kosapet",
      "Gudiyatham",
      "Arcot Road"
    ]
  },
  {
    name: "Thanjavur",
    code: "TNJ",
    headquarters: "Thanjavur",
    pincodeRange: "613001 - 613010",
    defaultPincode: "613001",
    popularAreas: [
      "Medical College Road",
      "New Bus Stand",
      "Old Bus Stand",
      "Kumbakonam Road",
      "Pattukkottai",
      "Kumbakonam",
      "Thiruvaiyaru",
      "Orathanadu"
    ]
  },
  {
    name: "Thoothukudi (Tuticorin)",
    code: "TUT",
    headquarters: "Thoothukudi",
    pincodeRange: "628001 - 628008",
    defaultPincode: "628001",
    popularAreas: [
      "Millerpuram",
      "Cruz Fernandez City",
      "Bryant Nagar",
      "VOC Road",
      "Tiruchendur",
      "Kovilpatti",
      "Kayalpattinam"
    ]
  },
  {
    name: "Chengalpattu",
    code: "CGL",
    headquarters: "Chengalpattu",
    pincodeRange: "603001 - 603003",
    defaultPincode: "603001",
    popularAreas: [
      "Mahabalipuram",
      "Guduvanchery",
      "Maraimalai Nagar",
      "Singaperumal Koil",
      "Kelambakkam",
      "Thiruporur",
      "Maduranthakam"
    ]
  },
  {
    name: "Kanchipuram",
    code: "KCH",
    headquarters: "Kanchipuram",
    pincodeRange: "631501 - 631503",
    defaultPincode: "631501",
    popularAreas: [
      "Sriperumbudur",
      "Walajabad",
      "Uthiramerur",
      "Enathur",
      "Orikkai",
      "Gandhi Road"
    ]
  },
  {
    name: "Tiruvallur",
    code: "TLR",
    headquarters: "Tiruvallur",
    pincodeRange: "602001 - 602025",
    defaultPincode: "602001",
    popularAreas: [
      "Avadi",
      "Poonamallee",
      "Red Hills",
      "Tiruttani",
      "Gummidipoondi",
      "Ponneri",
      "Minjur"
    ]
  },
  {
    name: "Kanyakumari (Nagercoil)",
    code: "KKI",
    headquarters: "Nagercoil",
    pincodeRange: "629001 - 629004",
    defaultPincode: "629001",
    popularAreas: [
      "Nagercoil Town",
      "Vadasery",
      "Kanyakumari Beach",
      "Marthandam",
      "Padmanabhapuram",
      "Colachel",
      "Thuckalay"
    ]
  },
  {
    name: "Dindigul",
    code: "DGL",
    headquarters: "Dindigul",
    pincodeRange: "624001 - 624005",
    defaultPincode: "624001",
    popularAreas: [
      "Kodaikanal",
      "Palani",
      "Oddanchatram",
      "Batlagundu",
      "Natham",
      "Nilakkottai"
    ]
  },
  {
    name: "Cuddalore",
    code: "CUD",
    headquarters: "Cuddalore",
    pincodeRange: "607001 - 607006",
    defaultPincode: "607001",
    popularAreas: [
      "Chidambaram",
      "Panruti",
      "Neyveli Township",
      "Virudhachalam",
      "Manjakuppam",
      "Portonovo (Parangipettai)"
    ]
  },
  {
    name: "Viluppuram",
    code: "VPM",
    headquarters: "Viluppuram",
    pincodeRange: "605601 - 605603",
    defaultPincode: "605601",
    popularAreas: [
      "Tindivanam",
      "Gingee",
      "Vikravandi",
      "Marakkanam",
      "Valavanur"
    ]
  },
  {
    name: "Tiruvannamalai",
    code: "TVM",
    headquarters: "Tiruvannamalai",
    pincodeRange: "606601 - 606604",
    defaultPincode: "606601",
    popularAreas: [
      "Girivalam Road",
      "Polur",
      "Arani",
      "Chengam",
      "Cheyyar",
      "Vandavasi"
    ]
  },
  {
    name: "Karur",
    code: "KRR",
    headquarters: "Karur",
    pincodeRange: "639001 - 639008",
    defaultPincode: "639001",
    popularAreas: [
      "Gandhigramam",
      "Vengamedu",
      "Thanthonimalai",
      "Kulithalai",
      "Aravakurichi",
      "Pugalur"
    ]
  },
  {
    name: "Namakkal",
    code: "NMK",
    headquarters: "Namakkal",
    pincodeRange: "637001 - 637003",
    defaultPincode: "637001",
    popularAreas: [
      "Tiruchengode",
      "Rasipuram",
      "Paramathi Velur",
      "Kolli Hills",
      "Kumarapalayam"
    ]
  },
  {
    name: "Krishnagiri",
    code: "KRI",
    headquarters: "Krishnagiri",
    pincodeRange: "635001 - 635002",
    defaultPincode: "635001",
    popularAreas: [
      "Hosur (Electronic City Border)",
      "Bagalur",
      "Pochampalli",
      "Uthangarai",
      "Denkanikottai"
    ]
  },
  {
    name: "Dharmapuri",
    code: "DPI",
    headquarters: "Dharmapuri",
    pincodeRange: "636701 - 636705",
    defaultPincode: "636701",
    popularAreas: [
      "Hogenakkal",
      "Harur",
      "Palacode",
      "Pennagaram",
      "Pappireddipatti"
    ]
  },
  {
    name: "Ranipet",
    code: "RPT",
    headquarters: "Ranipet",
    pincodeRange: "632401 - 632404",
    defaultPincode: "632401",
    popularAreas: [
      "Arcot",
      "Walajapet",
      "Arakkonam",
      "Sholinghur",
      "Nemili"
    ]
  },
  {
    name: "Tirupathur",
    code: "TPT",
    headquarters: "Tirupathur",
    pincodeRange: "635601 - 635602",
    defaultPincode: "635601",
    popularAreas: [
      "Vaniyambadi",
      "Ambur (Leather Hub)",
      "Yelagiri Hills",
      "Natrampalli"
    ]
  },
  {
    name: "Kallakurichi",
    code: "KLK",
    headquarters: "Kallakurichi",
    pincodeRange: "606202 - 606204",
    defaultPincode: "606202",
    popularAreas: [
      "Ulundurpet",
      "Sankarapuram",
      "Chinnasalem",
      "Kalvarayan Hills",
      "Tirukkoyilur"
    ]
  },
  {
    name: "Tenkasi",
    code: "TKS",
    headquarters: "Tenkasi",
    pincodeRange: "627811 - 627814",
    defaultPincode: "627811",
    popularAreas: [
      "Courtallam (Waterfalls)",
      "Sankarankovil",
      "Kadayanallur",
      "Alangulam",
      "Shenkottai"
    ]
  },
  {
    name: "Virudhunagar",
    code: "VDN",
    headquarters: "Virudhunagar",
    pincodeRange: "626001 - 626003",
    defaultPincode: "626001",
    popularAreas: [
      "Sivakasi (Cracker & Print Capital)",
      "Rajapalayam",
      "Srivilliputhur",
      "Aruppukkottai",
      "Sattur"
    ]
  },
  {
    name: "Sivaganga",
    code: "SVG",
    headquarters: "Sivaganga",
    pincodeRange: "630561 - 630562",
    defaultPincode: "630561",
    popularAreas: [
      "Karaikudi (Chettinad)",
      "Devakottai",
      "Manamadurai",
      "Kalayarkoil",
      "Tiruppattur"
    ]
  },
  {
    name: "Ramanathapuram",
    code: "RMD",
    headquarters: "Ramanathapuram",
    pincodeRange: "623501 - 623504",
    defaultPincode: "623501",
    popularAreas: [
      "Rameswaram",
      "Paramakudi",
      "Kilakarai",
      "Kamuthi",
      "Mandapam"
    ]
  },
  {
    name: "The Nilgiris",
    code: "NIL",
    headquarters: "Udhagamandalam (Ooty)",
    pincodeRange: "643001 - 643007",
    defaultPincode: "643001",
    popularAreas: [
      "Ooty Town",
      "Coonoor",
      "Kotagiri",
      "Gudalur",
      "Wellington"
    ]
  },
  {
    name: "Theni",
    code: "THI",
    headquarters: "Theni",
    pincodeRange: "625531 - 625534",
    defaultPincode: "625531",
    popularAreas: [
      "Periyakulam",
      "Bodinayakanur",
      "Chinnamanur",
      "Cumbum",
      "Andipatti",
      "Megamalai"
    ]
  },
  {
    name: "Pudukkottai",
    code: "PDK",
    headquarters: "Pudukkottai",
    pincodeRange: "622001 - 622005",
    defaultPincode: "622001",
    popularAreas: [
      "Aranthangi",
      "Alangudi",
      "Illuppur",
      "Viralimalai",
      "Avudaiyarkoil"
    ]
  },
  {
    name: "Nagapattinam",
    code: "NGP",
    headquarters: "Nagapattinam",
    pincodeRange: "611001 - 611003",
    defaultPincode: "611001",
    popularAreas: [
      "Velankanni",
      "Nagore",
      "Vedaranyam",
      "Kilvelur",
      "Thirukkuvalai"
    ]
  },
  {
    name: "Mayiladuthurai",
    code: "MYD",
    headquarters: "Mayiladuthurai",
    pincodeRange: "609001 - 609003",
    defaultPincode: "609001",
    popularAreas: [
      "Sirkazhi",
      "Poompuhar",
      "Kuthalam",
      "Tharangambadi (Tranquebar)",
      "Sembanarkoil"
    ]
  },
  {
    name: "Tiruvarur",
    code: "TVR",
    headquarters: "Tiruvarur",
    pincodeRange: "610001 - 610004",
    defaultPincode: "610001",
    popularAreas: [
      "Mannargudi",
      "Thiruthuraipoondi",
      "Kodavasal",
      "Needamangalam",
      "Valangaiman"
    ]
  },
  {
    name: "Ariyalur",
    code: "ALR",
    headquarters: "Ariyalur",
    pincodeRange: "621704 - 621715",
    defaultPincode: "621704",
    popularAreas: [
      "Jayankondam",
      "Udayarpalayam",
      "Sendurai",
      "Gangaikonda Cholapuram",
      "Andimadam"
    ]
  },
  {
    name: "Perambalur",
    code: "PBL",
    headquarters: "Perambalur",
    pincodeRange: "621212 - 621220",
    defaultPincode: "621212",
    popularAreas: [
      "Veppanthattai",
      "Kunnam",
      "Alathur",
      "Elambalur",
      "Poolambadi"
    ]
  }
];

export const getDistrictByName = (name: string): TNDistrict | undefined => {
  const query = name.toLowerCase().trim();
  return TAMIL_NADU_DISTRICTS.find(
    d => d.name.toLowerCase() === query || d.headquarters.toLowerCase() === query
  );
};

export const getPopularTNHubs = () => [
  { area: "Anna Nagar, Chennai", district: "Chennai", pincode: "600040" },
  { area: "T. Nagar, Chennai", district: "Chennai", pincode: "600017" },
  { area: "Velachery, Chennai", district: "Chennai", pincode: "600042" },
  { area: "RS Puram, Coimbatore", district: "Coimbatore", pincode: "641002" },
  { area: "Gandhipuram, Coimbatore", district: "Coimbatore", pincode: "641012" },
  { area: "KK Nagar, Madurai", district: "Madurai", pincode: "625020" },
  { area: "Thillai Nagar, Trichy", district: "Tiruchirappalli (Trichy)", pincode: "620018" },
  { area: "Fairlands, Salem", district: "Salem", pincode: "636016" },
  { area: "Palayamkottai, Tirunelveli", district: "Tirunelveli", pincode: "627002" },
  { area: "Medical College Rd, Thanjavur", district: "Thanjavur", pincode: "613004" }
];
