const UPPERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWERS = "abcdefghijklmnopqrstuvwxyz";
const NUMBERS = "1234567890";
const SIMILAR = "Il1o0O";

const LOCALSTORAGEKEY = "hsPasswordGen";
const Settings = {
    length: 24,
    lowercase: true,
    uppercase: true,
    numbers: true,
    symbols: true,
    symbolList: "!£$%^&*()][-+_=#@?<>,.:",
    excludeAmbiguous: true,
    startLetter: true,
    maxDupes: 1,
    generateCount: 1,

    parse: function(obj) {
        if(obj.hasOwnProperty("length")) this.length = obj.length;
        if(obj.hasOwnProperty("lowercase")) this.lowercase = obj.lowercase;
        if(obj.hasOwnProperty("uppercase")) this.uppercase = obj.uppercase;
        if(obj.hasOwnProperty("numbers")) this.numbers = obj.numbers;
        if(obj.hasOwnProperty("symbols")) this.symbols = obj.symbols;
        if(obj.hasOwnProperty("symbolList")) this.symbolList = obj.symbolList;
        if(obj.hasOwnProperty("excludeAmbiguous")) this.excludeAmbiguous = obj.excludeAmbiguous;
        if(obj.hasOwnProperty("startLetter")) this.startLetter = obj.startLetter;
        if(obj.hasOwnProperty("maxDupes")) this.maxDupes = obj.maxDupes;
        if(obj.hasOwnProperty("generateCount")) this.generateCount = obj.generateCount;
    }
}

const myModalAlternative = new bootstrap.Modal('#creditsModal', {});

const passwordList = document.getElementById("passwordList");

// Form elements
let lengthElement = document.getElementById("selectLength");
let upperElement = document.getElementById("selectUpper");
let lowerElement = document.getElementById("selectLower");
let numbersElement = document.getElementById("selectNumbers");
let symbolElement = document.getElementById("selectSymbols");
let symListElement = document.getElementById("selectSymbolsList");
let ambigElement = document.getElementById("selectAmbiguous");
let startLetterElement = document.getElementById("selectStartLetter");
let dupesElement = document.getElementById("selectDupes");
let genCountElement = document.getElementById("selectCount");

function init()
{
    loadSettings();

    lengthElement.selectedIndex = Settings.length - 4;
    upperElement.checked = Settings.uppercase;
    lowerElement.checked = Settings.lowercase;
    numbersElement.checked = Settings.numbers;
    symbolElement.checked = Settings.symbols;
    symListElement.value = Settings.symbolList;
    ambigElement.checked = Settings.excludeAmbiguous;
    startLetterElement.checked = Settings.startLetter;
    genCountElement.selectedIndex = Settings.generateCount - 1;
}

function loadSettings()
{
    const storedSettings = localStorage.getItem(LOCALSTORAGEKEY);
    if(storedSettings)
    {
        console.log("loaded: ");
        console.log(storedSettings);
        try {
            let parsedSettings = JSON.parse(storedSettings);
            Settings.parse(parsedSettings);
        } catch (error) {
            console.log("Error parsing settings: ");
            console.log(error);
        }
    }
}

function settingsChanged()
{
    Settings.length = parseInt(lengthElement.options[lengthElement.selectedIndex].text);
    Settings.uppercase = upperElement.checked == true;
    Settings.lowercase = lowerElement.checked == true;
    Settings.numbers = numbersElement.checked == true;
    Settings.symbols = symbolElement.checked == true;
    Settings.symbolList = symListElement.value;
    Settings.excludeAmbiguous = ambigElement.checked == true;
    Settings.startLetter = startLetterElement.checked == true;
    Settings.maxDupes = parseInt(dupesElement.options[dupesElement.selectedIndex].text);
    if (isNaN(Settings.maxDupes))
        Settings.maxDupes = 0;
    Settings.generateCount = parseInt(genCountElement.options[genCountElement.selectedIndex].text);

    saveSettings();
}

function saveSettings()
{
    console.log("Saving: ");
    console.log(Settings);
    localStorage.setItem(LOCALSTORAGEKEY, JSON.stringify(Settings));
}

function generate()
{
    passwordList.replaceChildren();
    console.log("Generating",Settings.generateCount,"passwords:");
    for(let i = 0; i < Settings.generateCount; i++)
    {
        let pw = getPassword();
        passwordList.appendChild(createPasswordText(i+1, pw, false));
    }
}

function getPassword()
{
    let chars = "";
    if (Settings.lowercase) chars += LOWERS;
    if (Settings.uppercase) chars += UPPERS;
    if (Settings.numbers) chars += NUMBERS;
    if (Settings.symbols) chars += Settings.symbolList;
    if (Settings.excludeAmbiguous)
    {
        for(let c = 0; c < SIMILAR.length; c++)
        {
            chars = chars.replace(SIMILAR[c], "");
        }
    }

    //console.log(chars.length, Settings.length);
    if (Settings.maxDupes>0&&Settings.maxDupes*chars.length < Settings.length)
    {
        console.log("Will run out of chars!!!!");
    }

    //console.log(chars);

    let charCounts = {};
    let password = "";

    if (Settings.startLetter)
    {
        const LETTERS = UPPERS + LOWERS;
        let randomIndex = 0;
        let randomRandoms = Math.floor(Math.random() * 5)+1;
        for(let j = 0;j<randomRandoms;j++) 
            randomIndex = Math.floor(Math.random() * LETTERS.length);

        let randomChar = chars[randomIndex];
        password += randomChar;

        if (charCounts.hasOwnProperty(randomChar)) charCounts[randomChar] += 1;
        else charCounts[randomChar] = 1;
    }

    while(password.length != Settings.length)
    {
        if (chars.length < 1)
            break;

        let randomIndex = 0;
        let randomRandoms = Math.floor(Math.random() * 5)+1;
        for(let j = 0;j<randomRandoms;j++) 
            randomIndex = Math.floor(Math.random() * chars.length);

        let randomChar = chars[randomIndex];

        if (Settings.maxDupes > 0 && charCounts.hasOwnProperty(randomChar) && charCounts[randomChar] >= Settings.maxDupes)
        {
            chars = chars.replace(randomChar, "");
            continue;
        }

        password += randomChar;

        if (charCounts.hasOwnProperty(randomChar)) charCounts[randomChar] += 1;
        else charCounts[randomChar] = 1;
    }

    //console.log(password);
    return password;
}

function createPasswordText(number, pw, addButton)
{
    let inputgroup = document.createElement("div");
    inputgroup.className = "input-group w-75 mono";

    let left = document.createElement("span");
    left.className = "input-group-text";
    //left.id = "addon"+number;
    left.innerHTML = number;
    inputgroup.appendChild(left);

    let txt = document.createElement("input");
    txt.className = "text-center form-control";
    txt.readOnly = true;
    //txt.setAttribute('aria-describedby', left.id);
    txt.value = pw;
    inputgroup.appendChild(txt);

    if (addButton)
    {
        let btn = document.createElement("button");
        btn.className = "btn btn-outline-secondary"
        btn.innerHTML = "Copy";
        inputgroup.appendChild(btn);
    }

    return inputgroup;
}

function showCredits()
{
    myModalAlternative.show();
}

function closeCredits()
{
    myModalAlternative.hide();
}