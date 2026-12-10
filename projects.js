const shots = (name, n = 8) => Array.from({ length: n }, (_, i) => `${name}-${i + 1}.png`);

window.PROJECTS = [
  {
    id: "kimfresh-web",
    title: "KIMFRESH Website",
    category: "Website Design",
    text: "A capstone project in which I served as Project Manager and UI/UX Designer. I am particularly proud of the final design, especially its color palette.",
    images: shots("kimfresh-web")
  },
  {
    id: "barangay-links",
    title: "Barangay Links",
    category: "Website Design",
    text: "Case study to be published soon.",
    images: shots("barangay-links")
  },
  {
    id: "kimfresh-app",
    title: "KIMFRESH Mobile App",
    category: "Mobile Application Design",
    text: "A capstone project in which I served as Project Manager and UI/UX Designer. I am particularly proud of the final design, especially its color palette.",
    portrait: true,
    images: shots("kimfresh-app")
  },
  {
    id: "eztrip",
    title: "EZTRIP",
    category: "Mobile Application Design",
    text: "Case study to be published soon.",
    portrait: true,
    images: shots("eztrip")
  },
  {
    id: "furrpet",
    title: "FurrPet",
    category: "Mobile Application Design",
    text: "Case study to be published soon.",
    portrait: true,
    images: shots("furrpet")
  },
  {
    id: "nightosphere",
    title: "Nightosphere",
    category: "Infographic",
    text: "Case study to be published soon.",
    images: shots("nightosphere")
  }
];
