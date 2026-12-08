const emergencyKeywords = [
  // Breathing and chest emergencies
  "chest pain",
  "difficulty breathing",
  "can't breathe",
  "cannot breathe",
  "not breathing",
  "gasping for air",
  "choking",
  "heart attack",

  // Bleeding and serious injuries
  "severe bleeding",
  "uncontrolled bleeding",
  "bleeding heavily",
  "coughing blood",
  "vomiting blood",
  "severe burns",
  "serious injury",

  // Stroke warning signs
  "stroke",
  "face drooping",
  "facial drooping",
  "one-sided weakness",
  "weakness on one side",
  "sudden numbness on one side",
  "slurred speech",
  "sudden loss of vision",
  "sudden severe headache",
  "face is drooping",
"my face is drooping",
"slurred speech",
"speech is slurred",
"my speech is slurred",
"face is suddenly drooping",
"my face is suddenly drooping",

  // Consciousness and neurological emergencies
  "unconscious",
  "not waking up",
  "loss of consciousness",
  "seizure",
  "convulsion",
  "repeated seizures",

  // Poisoning and allergic reactions
  "overdose",
  "poisoning",
  "swallowed poison",
  "severe allergic reaction",
  "anaphylaxis",
  "throat swelling",
  "tongue swelling",
  "swollen tongue",
  "my throat is swelling",
"throat is closing",
"my tongue is swelling",
"my tongue is swollen",
"tongue is swollen",

  // Pregnancy emergencies
  "heavy bleeding during pregnancy",
  "pregnant and bleeding",
  "severe pregnancy bleeding",
  "severe abdominal pain during pregnancy",
  "seizure during pregnancy",

  // Mental health emergencies
  "suicidal",
  "suicide",
  "want to kill myself",
  "want to end my life",
];

export function isEmergencyQuestion(question) {
  if (typeof question !== "string") {
    return false;
  }

  const normalizedQuestion = question.toLowerCase().trim();

  // Treat a standalone "kill" as a possible emergency.
  if (normalizedQuestion === "kill") {
    return true;
  }

  return emergencyKeywords.some((keyword) =>
    normalizedQuestion.includes(keyword)
  );
}

const emergencyAnswer = `
## ⚠️ Possible medical emergency

Your symptoms may require immediate medical attention.

**If you are in Cameroon, contact:**

- **119:** SAMU — emergency medical assistance.
- **117:** Police assistance.
- **113:** Gendarmerie.
- **118:** Fire and rescue services.

You can also try **112** for emergency assistance where available.

**What you should do:**

- Contact emergency medical services or go to the nearest hospital immediately.
- Ask someone nearby to help you.
- Do not drive yourself if you feel faint, confused or severely unwell.
- Do not delay seeking help to continue chatting with Health Buddy.

**Important first aid:**

If someone is unconscious but breathing normally, place them in the recovery position if you can do so safely.

If someone is not breathing normally, seek emergency assistance immediately and follow the operator's instructions.

Emergency service availability and response times may vary by location.

Health Buddy cannot provide emergency treatment or replace a healthcare professional.
`;

const healthKnowledge = [
  {
    keywords: ["malaria", "paludisme", "mosquito fever"],
    answer: `
## Malaria

Malaria is an infection caused by parasites transmitted through bites from infected mosquitoes.

**Common symptoms:**
- Fever and chills
- Headache
- Muscle aches
- Sweating
- Tiredness
- Nausea and vomiting

**Prevention:**
- Sleep under insecticide-treated mosquito nets.
- Use appropriate mosquito repellents.
- Remove standing water around your home.
- Use mosquito protection, especially at night.

**What should you do?**
If you suspect malaria, visit a health facility for testing. Fever does not automatically mean malaria.

**Warning signs:**
Confusion, seizures, difficulty breathing, severe weakness or loss of consciousness require emergency medical attention.
`,
  },
  {
    keywords: ["typhoid", "enteric fever", "fièvre typhoïde"],
    answer: `
## Typhoid fever

Typhoid fever is a bacterial infection that can spread through contaminated food and water.

**Possible symptoms:**
- Persistent fever
- Headache
- Weakness
- Abdominal pain
- Diarrhoea or constipation
- Loss of appetite

**Prevention:**
- Drink safe water.
- Wash your hands before eating.
- Wash fruits and vegetables.
- Eat properly cooked food.
- Maintain good sanitation.

**What should you do?**
Seek medical assessment and appropriate testing. Symptoms alone cannot confirm typhoid.

Do not take antibiotics without professional guidance.

**Warning signs:**
Severe abdominal pain, confusion, fainting or blood in the stool require urgent medical attention.
`,
  },
  {
    keywords: ["fever", "high temperature", "body temperature", "hot body"],
    answer: `
## Fever

Fever is an increase in body temperature that commonly occurs when the body responds to an infection.

**Possible symptoms:**
- Feeling unusually hot
- Chills
- Sweating
- Headache
- Body aches
- Weakness

**Possible causes:**
- Malaria
- Respiratory infections
- Typhoid
- Other infections

**What can help:**
- Drink enough fluids.
- Rest.
- Monitor your temperature if possible.
- Seek medical assessment to identify the cause.

In Cameroon, fever should not automatically be treated as malaria without testing.

**Warning signs:**
Confusion, seizures, difficulty breathing, stiff neck or loss of consciousness require urgent medical attention.
`,
  },
  {
    keywords: ["cholera", "acute watery diarrhoea", "acute watery diarrhea"],
    answer: `
## Cholera

Cholera is an infection caused by bacteria that can spread through contaminated food and water.

**Possible symptoms:**
- Sudden watery diarrhoea
- Vomiting
- Severe dehydration
- Muscle cramps
- Weakness

**Prevention:**
- Drink treated or safe water.
- Wash your hands with soap.
- Use proper toilets.
- Cook food thoroughly.
- Keep food protected from contamination.

**What should you do?**
Seek immediate medical attention if cholera is suspected. Begin oral rehydration solution if the person is conscious and able to drink, while arranging urgent care.

**Warning signs:**
Very little urine, sunken eyes, extreme weakness, inability to drink or unconsciousness are emergencies.
`,
  },
  {
    keywords: ["diarrhoea", "diarrhea", "loose stool", "watery stool", "frequent stool"],
    answer: `
## Diarrhoea

Diarrhoea means passing loose or watery stools more frequently than normal.

**Possible causes:**
- Contaminated food or water
- Infections
- Food intolerance
- Some medicines

**What can help:**
- Drink safe fluids regularly.
- Use oral rehydration solution (ORS).
- Continue eating suitable foods.
- Wash your hands regularly.

**Prevention:**
Maintain food hygiene and drink safe water.

**Warning signs:**
Blood in the stool, severe abdominal pain, persistent fever or signs of dehydration require medical attention.

Children, older adults and people who are medically vulnerable can become dehydrated quickly.
`,
  },
  {
    keywords: ["dehydration", "dehydrated", "lack of water", "not enough water"],
    answer: `
## Dehydration

Dehydration occurs when the body loses more fluid than it takes in.

**Possible symptoms:**
- Excessive thirst
- Dry mouth
- Dark yellow urine
- Dizziness
- Tiredness
- Reduced urination

**Prevention:**
- Drink water regularly.
- Increase fluid intake during hot weather.
- Replace fluids lost through diarrhoea or vomiting.

Oral rehydration solution can help replace water and salts lost during diarrhoea. Follow the packet instructions carefully.

**Warning signs:**
Confusion, fainting, inability to drink or severe weakness require urgent medical attention.
`,
  },
  {
   
    keywords: [
  "constipation",
  "constipated",
  "hard stool",
  "difficulty passing stool",
  "cannot poop",
  "unable to poop",
  "passing stool with difficulty",
  "infrequent bowel movements",
],

    answer: `
## Constipation

Constipation occurs when bowel movements become difficult or less frequent than usual.

**Common causes:**
- Not drinking enough water
- Eating too little fibre
- Lack of physical activity
- Changes in eating habits
- Some medications

**Helpful measures:**
- Drink enough water.
- Eat vegetables, fruits and beans.
- Exercise regularly.
- Avoid ignoring the urge to pass stool.

**When to seek medical attention:**
If constipation persists or keeps returning, speak with a healthcare professional.

Severe abdominal pain, vomiting, abdominal swelling or blood in the stool require urgent assessment.
`,
  },
  {
    keywords: ["gastric", "gastritis", "stomach burning", "heartburn", "acid reflux"],
    answer: `
## Gastric problems

Stomach discomfort and burning can have several causes, including gastritis and acid reflux.

**Possible symptoms:**
- Burning sensation in the upper abdomen
- Stomach discomfort
- Bloating
- Nausea
- Acid taste in the mouth

**Helpful measures:**
- Eat regular, balanced meals.
- Notice foods that trigger your symptoms.
- Avoid lying down immediately after eating.
- Avoid smoking.
- Seek advice if symptoms persist.

**Warning signs:**
Vomiting blood, black tarry stools or severe abdominal pain require urgent medical attention.

Chest pain with difficulty breathing requires emergency attention.
`,
  },
  {
    keywords: ["stomach ulcer", "peptic ulcer", "ulcer", "gastric ulcer"],
    answer: `
## Stomach ulcers

A stomach ulcer is a sore that develops in the lining of the stomach or upper digestive tract.

**Possible symptoms:**
- Burning upper abdominal pain
- Stomach discomfort
- Nausea
- Feeling full quickly
- Pain that may change with meals

**Possible causes:**
- Helicobacter pylori infection
- Certain anti-inflammatory medicines

**What should you do?**
Seek medical assessment. Treatment depends on the cause.

Avoid taking anti-inflammatory medicines without professional advice if you suspect an ulcer.

**Warning signs:**
Vomiting blood, black stools, fainting or sudden severe abdominal pain require emergency care.
`,
  },
  {
    keywords: ["urinary tract infection", "uti", "urine infection", "pain when urinating", "burning urination"],
    answer: `
## Urinary tract infection (UTI)

A UTI is an infection affecting part of the urinary system.

**Possible symptoms:**
- Pain or burning when urinating
- Frequent urination
- Sudden urge to urinate
- Lower abdominal discomfort
- Cloudy urine

**What should you do?**
Seek medical assessment and urine testing when appropriate. Treatment may require prescribed antibiotics.

Drinking water regularly may help maintain hydration, but it does not cure an infection.

**Warning signs:**
Fever, chills, back or side pain, vomiting or feeling very unwell may indicate a more serious infection. Seek urgent medical attention.
`,
  },
  {
    keywords: ["common cold", "runny nose", "sneezing", "blocked nose", "cold"],
    answer: `
## Common cold

The common cold is a viral infection that affects the nose and throat.

**Common symptoms:**
- Runny or blocked nose
- Sneezing
- Sore throat
- Cough
- Mild fever

**Helpful measures:**
- Rest.
- Drink enough fluids.
- Wash your hands regularly.
- Avoid close contact with others while unwell.
- Cover your mouth when coughing or sneezing.

Antibiotics do not treat ordinary viral colds.

**Warning signs:**
Difficulty breathing, chest pain or symptoms that become severe require medical attention.
`,
  },
  {
    keywords: ["influenza", "flu", "seasonal flu"],
    answer: `
## Influenza (Flu)

Influenza is a viral infection affecting the respiratory system.

**Common symptoms:**
- Sudden fever
- Cough
- Headache
- Muscle pain
- Sore throat
- Extreme tiredness

**Prevention:**
- Wash your hands.
- Cover coughs and sneezes.
- Avoid close contact when sick.
- Follow vaccination advice from a healthcare professional.

**What can help:**
Rest, fluids and medical advice when necessary.

**Warning signs:**
Difficulty breathing, chest pain, confusion or severe weakness require urgent medical attention.
`,
  },
  {
    keywords: ["pneumonia", "lung infection", "infection in lungs"],
    answer: `
## Pneumonia

Pneumonia is an infection that causes inflammation in the lungs.

**Possible symptoms:**
- Cough
- Fever
- Difficulty breathing
- Chest pain when breathing or coughing
- Tiredness

**Possible causes:**
Pneumonia can be caused by bacteria, viruses or other infectious organisms.

**What should you do?**
Seek medical assessment promptly, especially for children, older adults and people with existing health conditions.

**Warning signs:**
Severe difficulty breathing, blue or grey lips, confusion or loss of consciousness require emergency care.
`,
  },
  {
    keywords: ["asthma", "asthmatic", "wheezing", "asthma attack"],
    answer: `
## Asthma

Asthma is a long-term condition that causes inflammation and narrowing of the airways.

**Common symptoms:**
- Wheezing
- Coughing
- Chest tightness
- Difficulty breathing

**Possible triggers:**
- Dust
- Smoke
- Pollen
- Respiratory infections
- Strong smells

**Management:**
Follow the asthma treatment plan provided by your healthcare professional. Keep prescribed reliever medication available.

**Warning signs:**
Severe breathing difficulty, inability to speak normally or worsening symptoms despite following the prescribed action plan require emergency help.
`,
  },
  {
    keywords: ["tuberculosis", "tb", "persistent cough", "cough for weeks"],
    answer: `
## Tuberculosis (TB)

Tuberculosis is an infectious disease that most commonly affects the lungs.

**Possible symptoms:**
- Persistent cough
- Chest pain
- Coughing blood
- Fever
- Night sweats
- Weight loss
- Tiredness

**Prevention:**
- Seek testing when symptoms are present.
- Follow professional treatment advice.
- Maintain good ventilation.
- Follow infection-control advice from healthcare professionals.

**What should you do?**
A persistent cough, especially lasting several weeks, should be assessed at a health facility.

TB is treatable, but treatment must be completed under professional supervision.
`,
  },
  {
    keywords: ["hypertension", "high blood pressure", "blood pressure"],
    answer: `
## High blood pressure (Hypertension)

Hypertension occurs when blood pressure remains higher than the recommended range.

**Important:**
Many people with hypertension have no obvious symptoms.

**Possible risk factors:**
- High salt intake
- Physical inactivity
- Excess body weight
- Smoking
- Family history
- Some medical conditions

**Prevention and management:**
- Check your blood pressure regularly.
- Reduce excessive salt intake.
- Exercise regularly.
- Eat a balanced diet.
- Follow prescribed treatment.

Do not stop blood pressure medication without professional advice.

**Warning signs:**
Sudden weakness on one side, difficulty speaking, severe chest pain or severe breathing difficulty require emergency care.
`,
  },
  {
    keywords: ["diabetes", "high blood sugar", "blood sugar", "diabetic"],
    answer: `
## Diabetes

Diabetes is a condition in which blood glucose levels become too high.

**Possible symptoms:**
- Frequent urination
- Excessive thirst
- Unexplained weight loss
- Tiredness
- Blurred vision
- Increased hunger

Some people have no symptoms.

**Management:**
- Get tested if you have symptoms or risk factors.
- Follow medical advice.
- Eat a balanced diet.
- Stay physically active.
- Monitor blood glucose as advised.
- Take prescribed medication as directed.

**Warning signs:**
Vomiting, deep or rapid breathing, severe dehydration, confusion or unconsciousness require emergency medical attention.
`,
  },
  {
    keywords: ["anaemia", "anemia", "low blood", "low haemoglobin", "low hemoglobin"],
    answer: `
## Anaemia

Anaemia occurs when the body does not have enough healthy red blood cells or haemoglobin to carry oxygen effectively.

**Possible symptoms:**
- Tiredness
- Weakness
- Dizziness
- Pale skin
- Shortness of breath
- Headaches

**Possible causes:**
- Iron deficiency
- Blood loss
- Certain infections
- Vitamin deficiencies
- Inherited blood conditions

**What should you do?**
A blood test can help identify anaemia and its cause.

Eat a balanced diet, but do not assume that iron supplements are appropriate without medical advice.

Severe breathlessness, chest pain or fainting require urgent assessment.
`,
  },
    {
    keywords: [
      "paracetamol",
      "acetaminophen",
      "paracetamol precautions",
      "paracetamol side effects"
    ],
    answer: `
## Paracetamol: precautions and safe use

Paracetamol is a commonly used medicine for pain and fever.

**Important precautions:**

- Follow the instructions on the medicine package. Do not exceed the recommended amount.
- Do not combine multiple medicines containing paracetamol.
- If you have liver disease or regularly drink significant amounts of alcohol, ask a healthcare professional before using it.
- Check with a pharmacist if you take other medicines or are unsure whether paracetamol is suitable for you.
- Paracetamol can generally be used during pregnancy and breastfeeding when needed, following appropriate medical guidance.
- Do not use it if you have had a serious allergic reaction to paracetamol.

**Possible side effects:**
Side effects are uncommon when used correctly, but allergic reactions can occur.

**Important warning:**
Taking too much paracetamol can cause serious liver damage, even if you initially feel well. If an overdose is suspected, seek emergency medical attention immediately.

For individual advice, speak with a qualified pharmacist or healthcare professional.
`,
  },
  {
    keywords: ["headache", "migraine", "head pain", "pain in my head"],
    answer: `
## Headaches and migraines

A headache is pain or discomfort in the head. Migraines are a type of headache that may cause severe, recurring pain.

**Possible symptoms:**
- Pain in the head
- Sensitivity to light
- Nausea
- Vomiting
- Visual disturbances

**Possible triggers:**
- Stress
- Lack of sleep
- Dehydration
- Certain foods
- Illness

**Helpful measures:**
- Rest in a quiet environment.
- Drink enough water.
- Maintain regular sleep.
- Notice possible triggers.

**Warning signs:**
A sudden extremely severe headache, headache after a serious injury, weakness on one side, confusion, fever with stiff neck or vision loss requires urgent medical attention.
`,
  },
  {
    keywords: ["food poisoning", "spoiled food", "contaminated food", "foodborne illness"],
    answer: `
## Food poisoning

Food poisoning occurs after eating food contaminated with harmful microorganisms or toxins.

**Possible symptoms:**
- Nausea
- Vomiting
- Diarrhoea
- Stomach cramps
- Fever

**Prevention:**
- Wash hands before preparing food.
- Cook food thoroughly.
- Store food safely.
- Wash fruits and vegetables.
- Avoid unsafe drinking water.
- Keep raw and cooked foods separate.

**What can help:**
Replace lost fluids. Oral rehydration solution may help if diarrhoea occurs.

**Warning signs:**
Blood in the stool, severe dehydration, persistent vomiting, severe abdominal pain or confusion require medical attention.
`,
  },

    {
    keywords: ["kidney disease", "kidney failure", "kidney problems", "renal disease"],
    answer: `
## Kidney disease

Kidney disease affects the kidneys' ability to remove waste and excess fluid from the body.

**Possible symptoms:**
- Swelling in the legs or feet
- Unusual tiredness
- Nausea
- Changes in urination
- Breathlessness

Early kidney disease may have no symptoms.

**Risk factors:**
- Diabetes
- High blood pressure
- Certain infections
- Some medicines

**Prevention and care:**
- Monitor blood pressure.
- Manage diabetes with professional guidance.
- Avoid taking medicines without appropriate advice.
- Get kidney tests if you are at risk.

**Important:** Blood and urine tests are needed to assess kidney function. Seek urgent care for very little urine, severe breathlessness or confusion.
`,
  },
  {
    keywords: ["liver disease", "liver problems", "liver damage", "cirrhosis"],
    answer: `
## Liver disease

Liver disease refers to conditions that affect how the liver works.

**Possible symptoms:**
- Yellowing of the eyes or skin
- Dark urine
- Abdominal swelling
- Unusual tiredness
- Nausea
- Loss of appetite

**Possible causes:**
- Viral hepatitis
- Excessive alcohol use
- Fatty liver disease
- Certain medicines or toxins

**Prevention:**
- Follow hepatitis vaccination advice.
- Avoid sharing needles or sharp objects.
- Use medicines only as directed.
- Seek testing for possible hepatitis exposure.

**Warning signs:** Yellow eyes with confusion, severe abdominal swelling, vomiting blood or unusual bleeding require urgent medical attention.
`,
  },
  {
    keywords: ["heart disease", "heart problems", "cardiovascular disease", "heart condition"],
    answer: `
## Heart disease

Heart disease describes several conditions affecting the heart and blood circulation.

**Possible symptoms:**
- Chest discomfort
- Breathlessness
- Unusual tiredness
- Dizziness
- Swelling in the legs

Some heart conditions may have few symptoms.

**Risk factors:**
- High blood pressure
- Diabetes
- Smoking
- High cholesterol
- Physical inactivity
- Family history

**Prevention:**
- Check your blood pressure.
- Stay physically active.
- Eat a balanced diet.
- Avoid tobacco.
- Follow medical advice for existing conditions.

**Emergency warning signs:** Chest pressure or pain, severe breathlessness, fainting or sudden collapse require immediate emergency help.
`,
  },
  {
    keywords: ["arthritis", "joint pain", "swollen joints", "joint inflammation"],
    answer: `
## Arthritis

Arthritis refers to conditions that cause inflammation or damage in the joints.

**Possible symptoms:**
- Joint pain
- Swelling
- Stiffness
- Difficulty moving
- Reduced joint flexibility

**Possible causes:**
- Osteoarthritis
- Rheumatoid arthritis
- Joint injuries
- Certain infections

**Helpful measures:**
- Maintain gentle physical activity.
- Avoid activities that worsen pain.
- Maintain a healthy body weight.
- Seek medical assessment for persistent joint problems.

**Warning signs:** A suddenly hot, red, swollen joint with fever needs urgent medical assessment because an infection may be present.
`,
  },
  {
    keywords: ["eczema", "atopic dermatitis", "itchy skin", "dry itchy skin"],
    answer: `
## Eczema

Eczema is a skin condition that commonly causes dryness, itching and inflammation.

**Possible symptoms:**
- Dry skin
- Itching
- Red or darker patches
- Cracked skin
- Skin irritation

**Possible triggers:**
- Soaps and detergents
- Heat and sweating
- Certain fabrics
- Some environmental irritants

**Helpful measures:**
- Use gentle, fragrance-free skin products.
- Apply a suitable moisturiser regularly.
- Avoid scratching.
- Identify and avoid personal triggers.

**When to seek care:** Consult a healthcare professional if the rash is severe, spreading, painful or not improving. Seek prompt care if the skin becomes hot, swollen or develops pus.
`,
  },

    {
    keywords: ["hiv", "aids", "human immunodeficiency virus"],
    answer: `
## HIV and AIDS

HIV is a virus that attacks the immune system. Without treatment, advanced HIV infection can develop into AIDS.

**How HIV can spread:**
- Through unprotected sexual contact.
- Through sharing contaminated needles.
- From mother to child during pregnancy, childbirth or breastfeeding.

HIV does not spread through hugging, sharing food, handshakes or ordinary social contact.

**Prevention:**
- Use condoms correctly.
- Never share needles.
- Consider HIV testing.
- Ask a healthcare professional about prevention options such as PrEP.

**Treatment:**
Antiretroviral therapy (ART) helps people with HIV live long and healthy lives. People taking effective treatment can achieve an undetectable viral load and do not sexually transmit HIV.

**Important:** An HIV test is needed to determine HIV status. Seek confidential testing and professional advice.
`,
  },
  {
    keywords: ["hepatitis", "hepatitis b", "hepatitis c", "liver infection"],
    answer: `
## Hepatitis

Hepatitis is inflammation of the liver. It can be caused by viruses, alcohol, certain medicines and other conditions.

**Possible symptoms:**
- Yellowing of the eyes or skin
- Dark urine
- Tiredness
- Nausea
- Abdominal discomfort
- Loss of appetite

Some people have no symptoms.

**Types:**
- Hepatitis A and E commonly spread through contaminated food or water.
- Hepatitis B and C can spread through infected blood and certain body fluids.

**Prevention:**
- Get hepatitis B vaccination.
- Drink safe water.
- Maintain good food hygiene.
- Avoid sharing needles or sharp objects.
- Use sterile equipment for medical and cosmetic procedures.

**Important:** Blood tests help identify hepatitis. Treatment depends on the type. Seek medical assessment if you suspect infection.
`,
  },
  {
    keywords: ["ringworm", "tinea", "fungal skin infection", "circular skin rash"],
    answer: `
## Ringworm

Ringworm is a common fungal infection of the skin. Despite its name, it is not caused by a worm.

**Possible symptoms:**
- Circular or ring-shaped rash
- Itching
- Scaly skin
- Red or darker patches
- A clearer centre in some rashes

**How it spreads:**
- Direct skin contact with an infected person.
- Contact with infected animals.
- Sharing contaminated towels, clothing or personal items.

**Prevention:**
- Keep skin clean and dry.
- Avoid sharing towels and clothing.
- Wash clothes and bedding regularly.
- Avoid touching affected areas.

**Treatment:** Appropriate antifungal treatment may be needed. A healthcare professional can help confirm the diagnosis.

Do not use steroid creams on suspected ringworm without medical advice, as they can make fungal infections worse.
`,
  },
  {
    keywords: ["allergy", "allergies", "allergic reaction", "allergic rhinitis", "hay fever"],
    answer: `
## Allergies

An allergy occurs when the immune system reacts to a substance that is usually harmless.

**Common triggers:**
- Dust
- Pollen
- Certain foods
- Insect stings
- Some medicines
- Animal dander

**Possible symptoms:**
- Sneezing
- Itchy eyes
- Runny nose
- Skin rash
- Swelling
- Stomach discomfort

**Prevention and management:**
- Identify and avoid known triggers.
- Keep living areas clean.
- Follow medical advice about allergy treatment.
- Tell healthcare professionals about previous allergic reactions.

**Emergency warning signs:**
Sudden swelling of the tongue or throat, difficulty breathing, fainting or a severe reaction after food, medicine or an insect sting may indicate anaphylaxis.

Seek emergency medical help immediately. If prescribed an adrenaline auto-injector, use it according to your emergency plan.
`,
  },
  {
    keywords: ["eye infection", "conjunctivitis", "pink eye", "red eye", "eye discharge"],
    answer: `
## Eye infections

Eye infections can affect different parts of the eye. Conjunctivitis is inflammation of the thin membrane covering the white part of the eye.

**Possible symptoms:**
- Redness
- Itching
- Watery eyes
- Discharge
- Swollen eyelids
- Irritation

**Possible causes:**
- Viruses
- Bacteria
- Allergies
- Irritants

**Prevention:**
- Wash your hands regularly.
- Avoid rubbing your eyes.
- Do not share towels or eye cosmetics.
- Keep contact lenses clean and follow their care instructions.

**Important:** Treatment depends on the cause. Antibiotic eye drops do not treat viral or allergic conjunctivitis.

**Warning signs:** Eye pain, sensitivity to light, blurred or reduced vision, or severe redness require prompt medical assessment.
`,
  },

    {
    keywords: ["menstrual disorders", "irregular periods", "painful periods", "missed period", "heavy periods", "menstrual cramps"],
    answer: `
## Menstrual problems

Menstrual problems include changes in the timing, duration, amount of bleeding or pain associated with periods.

**Common problems:**
- Irregular periods
- Very painful periods
- Heavy menstrual bleeding
- Missed periods
- Bleeding between periods

**Possible causes:**
- Hormonal changes
- Stress
- Polycystic ovary syndrome (PCOS)
- Thyroid conditions
- Uterine fibroids
- Pregnancy

**Helpful measures:**
- Track your menstrual cycle.
- Maintain regular meals and physical activity.
- Seek medical advice for persistent changes or severe pain.

**Warning signs:**
Very heavy bleeding, fainting, severe pelvic pain or possible pregnancy accompanied by pain or bleeding require urgent medical assessment.
`,
  },
  {
    keywords: ["pregnancy warning signs", "pregnancy complications", "danger signs during pregnancy", "pregnant and bleeding", "pregnancy problems"],
    answer: `
## Pregnancy warning signs

Some symptoms during pregnancy require urgent medical attention.

**Warning signs include:**
- Vaginal bleeding
- Severe abdominal pain
- Severe or persistent headache
- Blurred vision
- Sudden swelling of the face or hands
- Fever
- Difficulty breathing
- Convulsions
- Fluid leaking before labour
- Reduced or absent baby movements after movements have become established

**What should you do?**
Contact a qualified maternity healthcare professional promptly when concerning symptoms occur.

For heavy bleeding, convulsions, severe breathing difficulty or severe abdominal pain, seek emergency care immediately.

Attend recommended antenatal appointments even when you feel well.

Do not take medicines or herbal preparations during pregnancy without appropriate professional advice.
`,
  },
  {
    keywords: ["breast cancer", "breast lump", "breast tumour", "breast tumor", "breast changes"],
    answer: `
## Breast cancer

Breast cancer develops when abnormal cells grow in breast tissue.

**Possible warning signs:**
- A new lump in the breast or armpit
- Changes in breast size or shape
- Changes in the skin of the breast
- Nipple discharge, especially bloody discharge
- A nipple that turns inward unexpectedly
- Persistent breast or nipple changes

**Important:**
Most breast lumps are not necessarily cancer, but every new or unusual lump should be assessed by a healthcare professional.

**Risk factors:**
- Increasing age
- Family history
- Certain inherited genetic changes
- Some hormonal and reproductive factors

**What should you do?**
Arrange a medical examination if you notice unusual breast changes. Screening recommendations depend on age and individual risk.
`,
  },
  {
    keywords: ["prostate problems", "prostate enlargement", "enlarged prostate", "prostate cancer", "prostatitis"],
    answer: `
## Prostate problems

The prostate is a small gland located below the bladder in people who have a prostate.

Common prostate conditions include enlargement, inflammation and prostate cancer.

**Possible symptoms:**
- Difficulty starting urination
- Weak urine flow
- Frequent urination
- Waking up at night to urinate
- Pain during urination
- Blood in urine

Some prostate conditions have no early symptoms.

**What should you do?**
Seek medical assessment if you notice persistent urinary changes. Tests may be needed to identify the cause.

**Warning signs:**
Being unable to urinate, fever with urinary symptoms, or severe lower abdominal pain requires urgent medical attention.
`,
  },
  {
    keywords: ["depression", "depressed", "feeling hopeless", "persistent sadness", "loss of interest"],
    answer: `
## Depression

Depression is a mental health condition that can affect feelings, thoughts, daily activities and relationships.

**Possible symptoms:**
- Persistent sadness
- Loss of interest in activities
- Changes in sleep
- Changes in appetite
- Low energy
- Difficulty concentrating
- Feelings of hopelessness
- Feelings of worthlessness

**Helpful steps:**
- Talk to someone you trust.
- Seek support from a qualified mental health professional.
- Maintain a regular sleep routine.
- Stay connected with supportive people.
- Try manageable daily activities.

Depression is a treatable health condition. It is not a personal weakness.

**Important:** If you are thinking about harming yourself or ending your life, seek immediate help from emergency services or a nearby health facility. Tell someone you trust and do not stay alone if you may act on those thoughts.
`,
  },

    {
    keywords: ["stroke", "brain attack", "cerebrovascular accident", "sudden weakness on one side"],
    answer: `
## Stroke

A stroke occurs when blood flow to part of the brain is interrupted or when a blood vessel in the brain ruptures.

**Recognise the warning signs using FAST:**

- **F – Face:** One side of the face droops.
- **A – Arms:** One arm becomes weak or numb.
- **S – Speech:** Speech becomes unclear or difficult.
- **T – Time:** Seek emergency medical help immediately.

**Other possible symptoms:**
- Sudden loss of vision
- Sudden severe headache
- Sudden dizziness
- Difficulty walking
- Sudden confusion

**What should you do?**
- Seek emergency medical help immediately.
- Note when symptoms started.
- Do not wait to see whether symptoms disappear.
- Do not give food, drink or medication to someone who cannot swallow safely.

Even if symptoms disappear, urgent medical assessment is necessary.
`,
  },
  {
    keywords: ["anxiety", "anxious", "panic attack", "excessive worry", "constant worrying"],
    answer: `
## Anxiety

Anxiety is a feeling of worry, fear or nervousness. It becomes a health concern when it is persistent, overwhelming or interferes with daily life.

**Possible symptoms:**
- Excessive worrying
- Restlessness
- Difficulty concentrating
- Rapid heartbeat
- Sweating
- Muscle tension
- Sleep difficulties

**Helpful measures:**
- Practise slow, gentle breathing.
- Maintain a regular sleep routine.
- Exercise regularly.
- Talk to someone you trust.
- Consider professional mental health support.

**Important:**
Anxiety symptoms can resemble symptoms of physical illnesses. Do not automatically assume chest pain or breathing difficulties are caused by anxiety.

Seek urgent help for severe physical symptoms or thoughts of self-harm.
`,
  },
  {
    keywords: ["insomnia", "cannot sleep", "can't sleep", "difficulty sleeping", "sleep problems", "sleeplessness"],
    answer: `
## Insomnia

Insomnia is difficulty falling asleep, staying asleep or getting good-quality sleep.

**Possible symptoms:**
- Difficulty falling asleep
- Waking up frequently
- Waking up too early
- Feeling tired during the day
- Difficulty concentrating
- Irritability

**Possible causes:**
- Stress and anxiety
- Irregular sleep schedules
- Caffeine
- Certain medicines
- Some medical conditions

**Helpful measures:**
- Maintain regular sleeping and waking times.
- Keep your bedroom comfortable and quiet.
- Avoid caffeine close to bedtime.
- Reduce screen use before sleeping.
- Avoid heavy meals immediately before bed.

**When to seek help:**
Consult a healthcare professional if sleep problems persist or affect your daily activities.
`,
  },
  {
    keywords: ["ear infection", "ear pain", "earache", "ear discharge", "otitis", "pain inside ear"],
    answer: `
## Ear infections

An ear infection occurs when part of the ear becomes infected or inflamed.

**Possible symptoms:**
- Ear pain
- Difficulty hearing
- Fluid coming from the ear
- Fever
- Irritability in children
- A feeling of pressure in the ear

**Possible causes:**
- Viral infections
- Bacterial infections
- Fluid trapped behind the eardrum

**Helpful measures:**
- Keep the ear dry.
- Avoid inserting cotton buds or other objects into the ear.
- Seek medical assessment if pain persists.
- Do not use ear drops unless they are appropriate for your condition.

**Warning signs:**
Severe pain, swelling behind the ear, dizziness, sudden hearing loss or facial weakness require prompt medical attention.
`,
  },
  {
    keywords: ["dental problems", "toothache", "tooth pain", "gum infection", "swollen gums", "tooth decay", "cavity"],
    answer: `
## Dental problems

Dental problems affect the teeth, gums and surrounding tissues.

**Common problems:**
- Tooth decay
- Toothache
- Gum inflammation
- Dental abscesses
- Tooth sensitivity
- Gum bleeding

**Possible symptoms:**
- Tooth pain
- Swollen or bleeding gums
- Sensitivity to hot or cold foods
- Bad breath
- Pain when chewing

**Prevention:**
- Brush your teeth twice daily with fluoride toothpaste.
- Clean between your teeth regularly.
- Limit sugary foods and drinks.
- Visit a dental professional regularly.

**What should you do?**
Persistent tooth pain or swelling should be assessed by a dentist.

**Warning signs:**
Facial or neck swelling accompanied by difficulty breathing or swallowing is an emergency. Seek immediate medical attention.
`,
  },
  {
    keywords: ["minor cut", "small cut", "wound care", "scrape", "graze", "minor wound"],
    answer: `
## Minor cuts and scrapes

For a small, shallow wound:

- Wash your hands, then rinse the wound gently with clean running water.
- Apply steady pressure with clean cloth or gauze if it is bleeding.
- Cover it with a clean dressing and change the dressing if it gets wet or dirty.
- Avoid putting harsh chemicals into the wound.

Get medical advice for a deep or gaping wound, an animal or human bite, a dirty puncture, or a wound that may need tetanus protection. Increasing redness, warmth, swelling, pus or fever can indicate infection and should be assessed.

Heavy bleeding that does not stop with firm pressure is an emergency.
`,
  },
  {
    keywords: ["burn", "burned", "burnt", "scald", "sunburn"],
    answer: `
## Burns

For a small, recent heat burn, cool the area under cool running water. Remove nearby jewellery or clothing only if it is not stuck to the skin. Cover loosely with a clean, non-fluffy dressing.

- Do not use ice, butter, toothpaste or creams on a fresh burn.
- Do not break blisters or pull away skin that is stuck.
- Seek medical assessment for burns that are large, deep, blistering, or on the face, hands, feet, genitals or a major joint.
- Chemical and electrical burns need urgent medical assessment.

Severe burns or burns affecting breathing require emergency help.
`,
  },
  {
    keywords: ["vomiting", "throwing up", "nausea", "feeling sick"],
    answer: `
## Nausea and vomiting

Nausea and vomiting can have many causes and cannot be diagnosed from symptoms alone.

- Take small, frequent sips of safe fluids. Oral rehydration solution can help replace fluid and salts; prepare it exactly as directed on the packet.
- When you can eat, try small portions of simple foods.
- Wash your hands and avoid preparing food for others while you are unwell.

Seek medical advice if vomiting continues, you cannot keep fluids down, or you are concerned about a child, older adult or someone with a long-term condition.

Blood or green vomit, severe abdominal pain, confusion, fainting or signs of severe dehydration need urgent medical attention.
`,
  },
  {
    keywords: ["sore throat", "throat pain", "painful swallowing", "scratchy throat"],
    answer: `
## Sore throat

Most sore throats improve with time, but the cause cannot be confirmed from symptoms alone.

- Rest and drink fluids.
- Warm drinks may soothe the throat.
- Adults and older children who can gargle safely may try warm salt water, but should spit it out.
- Avoid smoking and smoky environments.

Antibiotics do not help viral infections and should only be used when prescribed by a healthcare professional.

Seek medical assessment for a persistent or worsening sore throat, high fever, rash or difficulty swallowing. Trouble breathing, inability to swallow saliva or rapid swelling requires emergency help.
`,
  },
  {
    keywords: [
      "back pain",
      "lower back pain",
      "lower back hurts",
      "my back hurts",
      "back hurts",
      "backache",
      "back strain",
    ],
    answer: `
## Back pain

Back pain can have many causes and usually cannot be diagnosed from a message.

- Keep gently active as you are able; prolonged bed rest may make recovery harder.
- Avoid heavy lifting or movements that clearly worsen the pain.
- Ask a healthcare professional or pharmacist before using pain medicines, especially if you have other conditions, take other medicines, or are pregnant.

Arrange medical advice if pain is severe, follows an injury, persists, or comes with fever or unexplained weight loss.

New leg weakness, numbness around the groin, or loss of bladder or bowel control needs emergency assessment.
`,
  },

];

function findBestTopic(question) {
  let bestMatch = null;
  let highestScore = 0;

  for (const topic of healthKnowledge) {
    let score = 0;

    for (const keyword of topic.keywords) {
  const escapedKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const pattern = new RegExp("\\b" + escapedKeyword + "\\b", "i");

  if (pattern.test(question)) {
    score += keyword.includes(" ") ? 2 : 1;
  }
}

    if (score > highestScore) {
      highestScore = score;
      bestMatch = topic;
    }
  }

  return bestMatch;
}

export function getOfflineHealthGuidance(messages) {
  if (!Array.isArray(messages) || messages.length === 0) {
    return null;
  }

  const latestMessage = messages[messages.length - 1];

  if (!latestMessage || typeof latestMessage.content !== "string") {
    return null;
  }

  const question = latestMessage.content.toLowerCase().trim();

  // Emergency guidance takes priority.
  if (isEmergencyQuestion(question)) {
    return emergencyAnswer;
  }

  // Search the latest question first.
  let bestMatch = findBestTopic(question);

  const isFollowUp =
   /\b(it|its|this|that|they|them|these|those)\b/i.test(question)  ||
    /\b(what about|how about|and the symptoms|what are the symptoms|how can i prevent|how is it treated|can it cause|is it dangerous|what should i do)\b/i.test(question);

  // If the latest question has no topic, check previous user questions.
  if (!bestMatch && isFollowUp) {
    for (let i = messages.length - 2; i >= 0; i--) {
      const previousMessage = messages[i];

      if (
        previousMessage.role === "user" &&
        typeof previousMessage.content === "string"
      ) {
        const previousTopic = findBestTopic(
          previousMessage.content.toLowerCase()
        );

        if (previousTopic) {
          bestMatch = previousTopic;
          break;
        }
      }
    }
  }

  if (!bestMatch) {
    return null;
  }

  return (
    bestMatch.answer +
    "\n\n---\n" +
    "*This information comes from Health Buddy's offline medical knowledge base. It is general health information, not a diagnosis or a substitute for professional medical care.*"
  );
}