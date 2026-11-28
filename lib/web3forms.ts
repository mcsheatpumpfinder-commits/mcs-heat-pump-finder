type Web3FormFields = Record<string, string>;

type Web3FormResponse = {
  success?: boolean;
  message?: string;
};

export async function submitWeb3Form(fields: Web3FormFields): Promise<void> {
  const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY;
  if (!accessKey) {
    throw new Error("The form is not configured yet. Please email us instead.");
  }

  const response = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      access_key: accessKey,
      botcheck: "",
      ...fields,
    }),
  });

  let result: Web3FormResponse = {};
  try {
    result = (await response.json()) as Web3FormResponse;
  } catch {
    result = {};
  }

  if (!response.ok || !result.success) {
    throw new Error(result.message || "The form could not be sent. Please try again.");
  }
}
