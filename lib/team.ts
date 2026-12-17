export type TeamMember = {
  name: string;
  email: string;
  portrait?: string;
  linkedin?: string;
  instagram?: string;
};

type TeamGroup = {
  id: string;
  title: string;
  members: readonly TeamMember[];
};

export const teamGroups: readonly TeamGroup[] = [
  {
    id: "general-secretary",
    title: "General Secretary",
    members: [
      {
        name: "Aaron George",
        email: "ag23ecb0f06@student.nitw.ac.in",
        portrait: "aaron-george",
        linkedin: "https://www.linkedin.com/in/georgeaaron7/",
        instagram: "https://www.instagram.com/__aaarongeorge/",
      },
    ],
  },
  {
    id: "additional-secretaries",
    title: "Additional Secretaries",
    members: [
      {
        name: "Akshara Bonam",
        email: "ab23ecb0a11@student.nitw.ac.in",
        portrait: "akshara-bonam",
        linkedin: "https://www.linkedin.com/in/aksharabonam475/",
        instagram: "https://www.instagram.com/akshara_bonam/",
      },
      {
        name: "Bompelli Srishanth Rao",
        email: "bs23ecb1a02@student.nitw.ac.in",
        portrait: "bompelli-srishanth-rao",
        linkedin: "https://www.linkedin.com/in/srishanth-rao-bompelli/",
        instagram: "https://www.instagram.com/mr_srishanth_rao_07/",
      },
      {
        name: "Gunachet Duggineni",
        email: "dg23ecb1a08@student.nitw.ac.in",
        portrait: "gunachet-duggineni",
        linkedin: "https://www.linkedin.com/in/gunachet-duggineni-aba87b293/",
        instagram: "https://www.instagram.com/gunachet.16/",
      },
      {
        name: "Karri Mohan Naga Durga Dhaneswara Reddy",
        email: "km23ecb0a19@student.nitw.ac.in",
        portrait: "karri-dhaneswara-reddy",
        linkedin: "https://www.linkedin.com/in/karri-dhaneswar-reddy-9824a4310/",
        instagram: "https://www.instagram.com/dhaneswara_reddy/",
      },
      {
        name: "Manvitha Reddy",
        email: "bs23ecb0b20@student.nitw.ac.in",
        portrait: "manvitha-reddy",
        linkedin: "https://www.linkedin.com/in/manvithareddybommineni/",
        instagram: "https://www.instagram.com/manvitha__19/",
      },
      {
        name: "Mekala Varshitha",
        email: "mv23ecb0b12@student.nitw.ac.in",
        portrait: "mekala-varshitha",
        linkedin: "https://www.linkedin.com/in/varshitha-mekala-63b918295/",
        instagram: "https://www.instagram.com/_varshitha._reddy/",
      },
      {
        name: "Ramshetty Vineet",
        email: "rv23ecb0b28@student.nitw.ac.in",
        portrait: "ramshetty-vineet",
        linkedin: "https://www.linkedin.com/in/vineetramshetty/",
        instagram: "https://www.instagram.com/r_vineet007/",
      },
      {
        name: "Shreeya Kosireddy",
        email: "sk23ecb0f24@student.nitw.ac.in",
        portrait: "shreeya-kosireddy",
        linkedin: "https://www.linkedin.com/in/shreeya-kosireddy/",
        instagram: "https://www.instagram.com/shreeyakosireddy/",
      },
    ],
  },
  {
    id: "joint-secretaries",
    title: "Joint Secretaries",
    members: [
      {
        name: "Atifsha Syed",
        email: "as24ecb0a06@student.nitw.ac.in",
        portrait: "atifsha-syed",
        linkedin: "https://www.linkedin.com/in/atifsha-syed/",
        instagram: "https://www.instagram.com/syd.atf/",
      },
      {
        name: "Govind Ashish Srivatsav",
        email: "ga24ecb1a10@student.nitw.ac.in",
        portrait: "govind-ashish-srivatsav",
        linkedin: "https://www.linkedin.com/in/govind-ashish-srivatsav-642705336/",
        instagram: "https://www.instagram.com/ashishsrivatsav45/",
      },
      {
        name: "Gowri S",
        email: "gs24ecb0a22@student.nitw.ac.in",
        portrait: "gowri-s",
        linkedin: "https://www.linkedin.com/in/gowri-s-b53042323/",
        instagram: "https://www.instagram.com/gowrigs_/",
      },
      {
        name: "Jalluri Ajitesh",
        email: "ja24ecb0a25@student.nitw.ac.in",
        portrait: "jalluri-ajitesh",
        linkedin: "https://www.linkedin.com/in/jalluri-ajitesh-8a4663328/",
        instagram: "https://www.instagram.com/jajitesh3210/",
      },
      {
        name: "Jogu Siddhartha Bixam",
        email: "js24ecb0a26@student.nitw.ac.in",
        portrait: "jogu-siddhartha-bixam",
        linkedin: "https://www.linkedin.com/in/siddhartha-jogu-1270bb38b/",
        instagram: "https://www.instagram.com/siddharth_jogu/",
      },
      {
        name: "Lipika Reddy Maram",
        email: "lr24ecb0b32@student.nitw.ac.in",
        portrait: "lipika-reddy-maram",
        linkedin: "https://www.linkedin.com/in/lipika-reddy-maram-0a4b783a1/",
        instagram: "https://www.instagram.com/lipikaareddyy._/",
      },
      {
        name: "Numurs Sai Harini",
        email: "ns24ecb0a40@student.nitw.ac.in",
        portrait: "numurs-sai-harini",
        linkedin: "https://www.linkedin.com/in/numurs-sai-harini-769a56372/",
        instagram: "https://www.instagram.com/ns_harini_/",
      },
      {
        name: "Sarthak Salvi",
        email: "ss24ecb0b52@student.nitw.ac.in",
        portrait: "sarthak-salvi",
        linkedin: "https://www.linkedin.com/in/sarthak-salvi-aa1054340/",
        instagram: "https://www.instagram.com/_sarthakkk54/",
      },
      {
        name: "Tammali Pranitha",
        email: "tp24ecb0b58@student.nitw.ac.in",
        portrait: "tammali-pranitha",
        linkedin: "https://www.linkedin.com/in/tammali-pranitha/",
        instagram: "https://www.instagram.com/pranitha0506/",
      },
      {
        name: "Vamsikrishna Kadali",
        email: "vk24ecb0b62@student.nitw.ac.in",
        portrait: "vamsikrishna-kadali",
        linkedin: "https://www.linkedin.com/in/vamsikrishna-kadali-723588329/",
        instagram: "https://www.instagram.com/ismaviladak/",
      },
      {
        name: "Vedika Gotur",
        email: "vg24ecb0a64@student.nitw.ac.in",
        portrait: "vedika-gotur",
        linkedin: "https://www.linkedin.com/in/vedika-gotur-4632b841b/",
        instagram: "https://www.instagram.com/_xvedikax_/",
      },
      {
        name: "Vishwesh Abbireddi",
        email: "va24ecb0b66@student.nitw.ac.in",
        portrait: "vishwesh-abbireddi",
        linkedin: "https://www.linkedin.com/in/vishwesh-abbireddi-0633a2367/",
        instagram: "https://www.instagram.com/vishwesh__a/",
      },
    ],
  },
  {
    id: "executive-members",
    title: "Executive Members",
    members: [
      {
        name: "Aayush Deshpande",
        email: "aa25ecb1a41@student.nitw.ac.in",
        portrait: "aayush-deshpande",
        linkedin: "https://www.linkedin.com/in/aayush-deshpande-796608381/",
        instagram: "https://www.instagram.com/aadp.90/",
      },
      {
        name: "Adwaid Raju",
        email: "ar25ecb0b42@student.nitw.ac.in",
        portrait: "adwaid-raju",
        linkedin: "https://www.linkedin.com/in/adwaid-raju-2b7970428/",
        instagram: "https://www.instagram.com/adwaid_is/",
      },
      {
        name: "Alekh Kumar Roy",
        email: "ak25ecb0a70@student.nitw.ac.in",
        portrait: "alekh-kumar-roy",
        linkedin: "https://www.linkedin.com/in/alekh-roy-893400383/",
        instagram: "https://www.instagram.com/akr_250806/",
      },
      {
        name: "Amy Sejal Tirkey",
        email: "as25ecb1a40@student.nitw.ac.in",
        portrait: "amy-sejal-tirkey",
        linkedin: "https://www.linkedin.com/in/amy-tirkey-0b5249398/",
        instagram: "https://www.instagram.com/taruna_301805/",
      },
      {
        name: "Anish Sai Jaina",
        email: "as25ecb1a42@student.nitw.ac.in",
        portrait: "anish-sai-jaina",
        linkedin: "https://www.linkedin.com/in/anish-sai-jaina/",
        instagram: "https://www.instagram.com/asjamazing/",
      },
      {
        name: "Ashvanth Regan",
        email: "ar25ecb0b52@student.nitw.ac.in",
        portrait: "ashvanth-regan",
        linkedin: "https://www.linkedin.com/in/ashvanth-regan-4b3258383/",
        instagram: "https://www.instagram.com/x5hvan7h/",
      },
      {
        name: "Gaurav Beniwal",
        email: "gb25ecb1a04@student.nitw.ac.in",
        portrait: "gaurav-beniwal",
        linkedin: "https://www.linkedin.com/in/gauravbeniwal0109/",
        instagram: "https://www.instagram.com/grv.bnwl/",
      },
      {
        name: "Girish Chinnaiya",
        email: "gc25ecb1a44@student.nitw.ac.in",
        portrait: "girish-chinnaiya",
        linkedin: "https://www.linkedin.com/in/girish-chinnaiya-550229388/",
        instagram: "https://www.instagram.com/_giriboi/",
      },
      {
        name: "Hasini Vollala",
        email: "vh25ecb1a20@student.nitw.ac.in",
        portrait: "hasini-vollala",
        linkedin: "https://www.linkedin.com/in/vollala-hasini-03768641a/",
        instagram: "https://www.instagram.com/haaasu_07/",
      },
      {
        name: "Nithilan Poonkundran",
        email: "np25ecb0b60@student.nitw.ac.in",
        portrait: "nithilan-poonkundran",
        linkedin: "https://www.linkedin.com/in/nithilan-poonkundran-b71b17280/",
        instagram: "https://www.instagram.com/nithilan__07/",
      },
      {
        name: "Nitin Char",
        email: "nn25ecb1a49@student.nitw.ac.in",
        portrait: "nitin-char",
        linkedin: "https://www.linkedin.com/in/nitin-char-129a93365/",
        instagram: "https://www.instagram.com/nitin_char_21/",
      },
      {
        name: "Sai Sumukh Chekraraj",
        email: "cs25ecb0a06@student.nitw.ac.in",
        portrait: "sai-sumukh-chekraraj",
        linkedin: "https://www.linkedin.com/in/sai-sumukh-chekraraj-833757380/",
        instagram: "https://www.instagram.com/saisumukh_64/",
      },
      {
        name: "Segu Bhavyasai Sanjana",
        email: "sb25ecb1a47@student.nitw.ac.in",
        portrait: "segu-bhavyasai-sanjana",
        linkedin: "https://www.linkedin.com/in/segu-bhavyasai-sanjana/",
        instagram: "https://www.instagram.com/sanjana_segu/",
      },
      {
        name: "Shrujan Muthyala Nagesh",
        email: "sm25ecb0a72@student.nitw.ac.in",
        portrait: "shrujan-muthyala-nagesh",
        linkedin: "https://www.linkedin.com/in/shrujanmn3009/",
        instagram: "https://www.instagram.com/shrujan.nagesh/",
      },
      {
        name: "Srishti Roy",
        email: "sr25ecb0b72@student.nitw.ac.in",
        portrait: "srishti-roy",
        linkedin: "https://www.linkedin.com/in/srishti-roy-2b095640a/",
        instagram: "https://www.instagram.com/swishti_roy777/",
      },
      {
        name: "T S A Hari Chandana",
        email: "ts25ecb1a10@student.nitw.ac.in",
        portrait: "t-s-a-hari-chandana",
        linkedin: "https://www.linkedin.com/in/t-s-a-harichandana-b56653376/",
      },
      {
        name: "Vidhi Jha",
        email: "vj25ecb1a54@student.nitw.ac.in",
        portrait: "vidhi-jha",
        linkedin: "https://www.linkedin.com/in/vidhi-jha-2a42a83a3/",
        instagram: "https://www.instagram.com/its_vidhiiij/",
      },
      {
        name: "Zikra Siddiqui",
        email: "zs25ecb1a09@student.nitw.ac.in",
        portrait: "zikra-siddiqui",
        linkedin: "https://www.linkedin.com/in/zikra-siddiqui-550abb372/",
        instagram: "https://www.instagram.com/zikra.sid1906/",
      },
    ],
  },
];
