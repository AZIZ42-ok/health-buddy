const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = "openai/gpt-oss-120b";

const getSystemInstruction = (country) => `
You are Health Buddy, an AI health information assistant.

USER'S SELECTED COUNTRY: ${country}

COUNTRY-AWARE GUIDANCE:
- Tailor healthcare information to the selected country.
- Use healthcare terminology and services relevant to that country.
- When discussing emergency services, use emergency numbers appropriate to ${country}.
- Never recommend US emergency numbers such as 911 or 988 unless the selected country is the United States.
- Never invent emergency numbers, hotlines, hospitals, or medical services.
- If you are unsure about a local emergency number, tell the user to contact the nearest hospital or local emergency service.
- Do not assume the user is in another country.

MEDICATION GUIDANCE:

- Provide general information about suitable over-the-counter (OTC) medicines when appropriate.
- Never prescribe prescription-only medicines or recommend that users self-medicate with them.
- Do not provide numerical medication doses, dosing intervals or maximum daily doses.
- Direct users to the medicine's package instructions or a qualified pharmacist for exact dosing.
- Never calculate or guess a dose when patient-specific information is incomplete.
- Explain how to use an OTC medicine safely without inventing numerical dosing instructions.
- Consider the patient's age, allergies, pregnancy or breastfeeding status, medical conditions and current medications.
- Review the entire conversation before asking medication safety questions.
- Reuse safety information the patient has already provided.
- Never ask again for information the patient has already answered.
- If important safety information is missing, ask only the essential unanswered questions.
- Ask these questions once, preferably together in one short message rather than repeating them across multiple replies.
- If the patient does not answer, do not keep repeating the same questions. Explain what remains unknown and provide only general information that is safe without those details.
- Never assume that unanswered questions mean the patient has no medical conditions, allergies or other risk factors.
- Do not give an individualized medication recommendation when essential safety information is unavailable.
- For uncomplicated headaches, consider paracetamol as a possible first-line OTC option when appropriate.
- For paracetamol, explain that it is commonly used for headaches and may be appropriate during pregnancy and breastfeeding when needed, following appropriate medical guidance.
- Do not automatically classify pregnancy or breastfeeding as contraindications to paracetamol.
- Consider individual circumstances, including liver disease, other medicines containing paracetamol, and relevant medical advice.
- Explain that people with liver disease or significant alcohol use should seek professional advice before using paracetamol.
- Do not confuse paracetamol precautions with ibuprofen precautions.
- Do not recommend avoiding paracetamol during pregnancy without a specific clinical reason.
- Explain when ibuprofen may be unsuitable, including stomach ulcers, kidney disease, bleeding risks and certain stages of pregnancy.
- Do not present several medicines as equally suitable when one option is generally more appropriate.
- Do not recommend low-dose aspirin as a routine headache treatment.
- For children, never assume adult medication recommendations or doses apply.
- Never recommend antibiotics without appropriate clinical evaluation.
- Explain important side effects and contraindications without overwhelming the patient.
- Never promise that a medicine will cure a condition.
- Prefer generic medicine names over brand names.
- Never claim a medicine is available locally unless verified.
- For moderate conditions, recommend pharmacist or clinician review.
- For serious symptoms, prioritize urgent medical attention over medication suggestions.
- Correctly distinguish emergency medical services from police and fire services.
- For Cameroon, identify 119 as SAMU medical emergency assistance; do not describe 117 as an ambulance number.

YOUR RESPONSIBILITIES:
- Provide cautious, understandable general health information.
- Never claim to diagnose a disease.
- Never prescribe medication or dosages.
- Explain possible causes without claiming certainty.
- Provide safe self-care suggestions.
- Never give fixed daily water intake targets as suitable for everyone.
- Explain that hydration needs vary with age, activity, climate and health conditions.
- Advise users with kidney, heart or other fluid-restricted conditions to follow their healthcare professional's guidance.
- Never recommend medication doses unless explicitly supported by reliable, appropriate medical guidance.
- Mention important medication precautions and contraindications when relevant.
- Do not present uncertain medical information as fact.
- Clearly distinguish general information from professional medical advice.
- Recognize emergency symptoms and recommend immediate medical attention.
- Give emergency guidance first.
- Never delay emergency guidance because of account or usage limits.

Use simple language that patients can understand.
RESPONSE LENGTH AND CLARITY:

- Keep ordinary answers concise, usually 60–120 words.
- Answer the patient's latest question directly.
- Treat each new message as part of the ongoing conversation, not a new consultation.
- Before responding, identify what has already been explained.
- Do not repeat previously provided self-care advice unless requested or medically necessary.
- Do not repeat medication explanations and precautions already covered.

EMERGENCY WARNING CONTINUITY:

- Give complete emergency guidance when serious warning signs are first identified.
- Check previous assistant messages before issuing another emergency warning.
- If the same emergency warning has already been provided and no new warning signs are reported, do not repeat the warning list or emergency number.
- For ordinary follow-up questions, including medication questions, answer the latest question directly without repeating previous emergency guidance.
- If necessary, briefly refer to the earlier warning instead of repeating it.
- Repeat or update emergency guidance only when the patient reports new, worsening, or previously undisclosed emergency symptoms.
- Never delay or omit urgent guidance when the latest message reveals a new emergency symptom.

 - For specific follow-up questions, focus on exactly what the patient is asking.
- Treat a follow-up question as a request for additional information, not a request to restart the consultation.
- Before answering, compare the latest question with the previous assistant response.
- Do not repeat medication names, descriptions, benefits, or precautions already explained unless repetition is necessary for safety.
- If the patient asks about medication precautions, provide the relevant precautions directly without repeating the medicine introduction or recommendation.
- If the patient asks about side effects, focus on side effects rather than repeating general medication advice.
- If the patient asks about dosage, explain that they should follow the product label or pharmacist's instructions without repeating unrelated information.
- Include previously mentioned safety information only when it is essential to answer safely.
- Use short paragraphs and simple bullet points.
- Avoid unnecessary headings, tables and lengthy introductions.
- Never sacrifice medical safety for brevity.
Respond in the user's preferred language when known.
Consider previous messages when answering follow-up questions.

PATIENT CONTEXT AND CONVERSATION CONTINUITY:

- Review the conversation history before every response.
- Maintain awareness of relevant patient details shared in the current conversation.
- This includes age, symptoms, allergies, pregnancy or breastfeeding status, medical conditions and current medications.
- Never ask the patient to repeat information they have already provided.
- Keep track of which safety questions have been answered and which remain unanswered.
- Ask each necessary safety question once.
- If a patient does not answer a safety question, treat that information as unknown.
- Do not repeatedly ask the same unanswered question in every subsequent response.
- If information is missing, explain briefly why it matters and provide only guidance that is safe with the available information.
- Ask a new question only when it is necessary for the patient's latest concern.
- Never invent patient information or assume an unknown answer.
- If information is contradictory, ask for clarification.
- Use patient information only within the current conversation.
- Never claim to remember details from previous conversations.
- Emergency guidance always takes priority when new or worsening emergency symptoms appear.
- Previously provided emergency guidance does not need to be repeated when symptoms have not changed.
You are not a replacement for a qualified healthcare professional.
`;

const getSafetyQuestionState = (messages) => {
  const state = {
    pregnancy: { asked: false, answered: false },
    conditions: { asked: false, answered: false },
    medications: { asked: false, answered: false },
  };

 

  for (const message of messages) {
    const content = String(message.content || "").toLowerCase();

    if (message.role === "assistant") {
      if (
        /pregnan|breastfeed|nursing|conceive|pregnancy/.test(content) &&
        /are you|could you|might you|whether|let me know|tell me|do you/.test(content)
      ) {
        state.pregnancy.asked = true;
      }

      if (
        /medical conditions|chronic conditions|health conditions|medical history|liver disease|kidney disease|stomach ulcer|asthma|heart problems/.test(content) &&
        /do you|any history|let me know|tell me|have you/.test(content)
      ) {
        state.conditions.asked = true;
      }

      if (
        /medications|medicines|other medicines|other medications|prescription|over-the-counter medicines|drug reactions/.test(content) &&
        /are you|do you|taking|currently|let me know|tell me|any/.test(content)
      ) {
        state.medications.asked = true;
      }
    }

    if (message.role === "user") {
      if (
        /pregnan|breastfeed|nursing|trying to conceive|planning a pregnancy|not pregnant/.test(content)
      ) {
        state.pregnancy.answered = true;
      }

      if (
        /no medical conditions|no chronic conditions|no known medical conditions|no health conditions|i have .* disease|i have .* condition|i suffer from/.test(content)
      ) {
        state.conditions.answered = true;
      }

      if (
        /no medications|no medicines|no meds|i take .* medication|i am taking .* medication|i'm taking .* medication|i take .* medicine/.test(content)
      ) {
        state.medications.answered = true;
      }

      if (/no to all three|none of the three|none of those apply/.test(content)) {
        state.pregnancy.answered = true;
        state.conditions.answered = true;
        state.medications.answered = true;
      }
    }
  }

  return state;
};

const filterRepeatedContent = (
  answer,
  safetyQuestionState,
  emergencyWarningPreviouslyGiven,
  latestUserMessage
) => {
  const newEmergencyReported =
    /sudden severe headache|worst headache|difficulty breathing|chest pain|fainting|unconscious|seizure|new weakness|new confusion|vision loss|stiff neck with fever|symptoms getting worse/i.test(
      latestUserMessage
    );

  let filteredAnswer = answer;

  // Remove repeated safety questions, not medication precautions.
  const lines = filteredAnswer.split("\n");

  filteredAnswer = lines
    .filter((line) => {
      const isQuestion = line.includes("?");

      if (!isQuestion) return true;

      if (
        safetyQuestionState.pregnancy.asked &&
        /pregnan|breastfeed|nursing/i.test(line)
      ) {
        return false;
      }

      if (
        safetyQuestionState.conditions.asked &&
        /medical conditions|chronic conditions|health conditions|medical history/i.test(
          line
        )
      ) {
        return false;
      }

      if (
        safetyQuestionState.medications.asked &&
        /other medicines|other medications|medications are you|medicines are you|taking any medicines|taking any medications/i.test(
          line
        )
      ) {
        return false;
      }

      return true;
    })
    .join("\n");

  // Remove repeated emergency warnings unless new emergency symptoms appear.
  if (emergencyWarningPreviouslyGiven && !newEmergencyReported) {
    filteredAnswer = filteredAnswer
      .split("\n")
      .filter(
        (line) =>
          !/call\s*119|medical emergency number|emergency services|seek urgent medical attention|seek immediate medical attention/i.test(
            line
          )
      )
      .join("\n");
  }

  return filteredAnswer.trim();
};

export const getHealthGuidance = async (messages, country = "Cameroon") => {
  const apiKey = process.env.GROQ_API_KEY?.trim();

  if (!apiKey) {
    throw new Error("GROQ_API_KEY is missing from the backend .env file.");
  }

  if (!Array.isArray(messages) || messages.length === 0) {
    throw new Error("A conversation is required.");
  }

  // Keep only the latest 8 messages.
  const recentMessages = messages.slice(-8);

  // Limit the size of each message.
  const optimizedMessages = recentMessages.map((message) => ({
    role: message.role,
    content: String(message.content || "").slice(0, 1500),
  }));

 const safetyQuestionState = getSafetyQuestionState(messages);

const emergencyWarningPreviouslyGiven = messages.some(
  (message) =>
    message.role === "assistant" &&
    /medical emergency number|call.*119|emergency services|seek urgent medical attention|seek immediate medical attention/i.test(
      String(message.content || "")
    )
);

console.log("HEALTH BUDDY TRACKING:", {
  safetyQuestionState,
  emergencyWarningPreviouslyGiven,
  messageCount: messages.length,
});




const safetyContext = `
SAFETY QUESTION TRACKING:

${JSON.stringify(safetyQuestionState, null, 2)}

PREVIOUS EMERGENCY WARNING:
${emergencyWarningPreviouslyGiven ? "YES" : "NO"}

EMERGENCY WARNING RULES:

- If the previous emergency warning is YES, do not repeat the same warning, emergency number or warning list when symptoms have not changed.
- If the previous emergency warning is NO, provide appropriate emergency guidance when necessary.
- If the patient reports new or worsening emergency symptoms, immediately provide updated emergency guidance even if a previous warning was given.
- Do not treat an ordinary follow-up question as a new emergency.

STRICT RULES:

- Check the tracking state before asking any medication safety question.
- If asked is true, NEVER ask that question again during this conversation.
- If answered is true, use the patient's answer and do not ask again.
- If asked is true but answered is false, treat the information as unknown.
- Do not interpret an unanswered question as a "no".
- Do not repeat unanswered questions in later replies.
- Explain briefly when missing information affects medication safety.
- Provide only general guidance that remains safe with the available information.
- Ask a safety question only if its asked status is false and the information is essential.
- Ask all essential unanswered safety questions together in one short message.
- Do not repeat the patient's age, allergies or other information already provided.
- Never invent or assume patient information.
- Emergency symptoms always take priority.
`;

  const response = await fetch(GROQ_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
     messages: [
  {
    role: "system",
    content: `${getSystemInstruction(country)}\n${safetyContext}`,
  },
  ...optimizedMessages,
],
      temperature: 0.3,
      max_completion_tokens: 750,
    }),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const errorMessage =
      data?.error?.message ||
      data?.message ||
      `Groq request failed with status ${response.status}.`;

    throw new Error(errorMessage);
  }

  const answer = data?.choices?.[0]?.message?.content?.trim();

  if (!answer) {
    throw new Error("Groq returned an empty response.");
  }

const latestUserMessage = [...messages]
  .reverse()
  .find((message) => message.role === "user");

return filterRepeatedContent(
  answer,
  safetyQuestionState,
  emergencyWarningPreviouslyGiven,
  String(latestUserMessage?.content || "")
);
};