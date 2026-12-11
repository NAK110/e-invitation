'use server';

import { event } from '@/content/event';
import { isPastDeadline, responsesClosedMessage } from '@/lib/event-time';
import {
  responseSchema,
  type ResponseInput,
  type SubmitResult,
} from '@/lib/response-schema';
import { saveResponse } from '@/lib/responses';

export async function submitResponse(
  input: ResponseInput
): Promise<SubmitResult> {
  if (isPastDeadline(event, new Date())) {
    return {
      success: false,
      error: responsesClosedMessage(event),
    };
  }

  const parsed = responseSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Check the form and try again.',
    };
  }

  try {
    return await saveResponse(parsed.data);
  } catch (error) {
    console.error('submitResponse failed', error);
    return {
      success: false,
      error: 'Your response did not save. Try again in a minute.',
    };
  }
}
