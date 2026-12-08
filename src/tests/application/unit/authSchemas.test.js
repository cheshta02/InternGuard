import { describe, it, expect } from 'vitest';
import {loginSchema, registerSchema, forgotEmailSchema, resetPasswordSchema} from '../../../schemas/authSchemas';
import { contactSchema } from '../../../schemas/contactSchema';

const validRegistration = {
  fullName: 'Aarav Sharma',
  email: 'aarav@example.com',
  contact: '9876543210',
  password: 'Strong@123',
  confirmPassword: 'Strong@123',
  securityQuestions: [
    { question: 'What is your childhood nickname?', answer: 'Aaru' },
    { question: 'What city were you born in?', answer: 'Delhi' },
    { question: "What's Your Dream Company?", answer: 'Google' },
  ],
  selectedPlan: 'free',
  termsAccepted: true,
};

describe('loginSchema', () => {
  it('accepts a valid email and non-empty password', () => {
    expect(loginSchema.safeParse({ email: 'user@example.com', password: 'pass123' }).success).toBe(true);
  });

  it('rejects an empty email', () => {
    expect(loginSchema.safeParse({ email: '', password: 'pass123' }).success).toBe(false);
  });

  it('rejects an invalid email format', () => {
    expect(loginSchema.safeParse({ email: 'userexample.com', password: 'pass123' }).success).toBe(false);
  });

  it('rejects an empty password', () => {
    expect(loginSchema.safeParse({ email: 'user@example.com', password: '' }).success).toBe(false);
  });

  it('trims whitespace around email', () => {
    const result = loginSchema.safeParse({ email: ' user@example.com ', password: 'pass123' });
    expect(result.success).toBe(true);
    expect(result.data.email).toBe('user@example.com');
  });
});

describe('registerSchema', () => {
  it('accepts a complete valid registration', () => {
    expect(registerSchema.safeParse(validRegistration).success).toBe(true);
  });

  it('rejects a name shorter than two characters', () => {
    expect(registerSchema.safeParse({ ...validRegistration, fullName: 'A' }).success).toBe(false);
  });

  it('rejects an invalid email', () => {
    expect(registerSchema.safeParse({ ...validRegistration, email: 'aarav.example.com' }).success).toBe(false);
  });

  it('rejects a contact number that does not match the schema pattern', () => {
    expect(registerSchema.safeParse({ ...validRegistration, contact: '12345' }).success).toBe(false);
  });

  it('requires a password of at least eight characters with upper, lower, number and special character', () => {
    for (const password of ['short1@', 'lowercase@1', 'UPPERCASE@1', 'NoNumber@@', 'NoSpecial123']) {
      expect(registerSchema.safeParse({ ...validRegistration, password, confirmPassword: password }).success).toBe(false);
    }
  });

  it('rejects mismatched passwords', () => {
    const result = registerSchema.safeParse({ ...validRegistration, confirmPassword: 'Different@123' });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues.some((issue) => issue.path[0] === 'confirmPassword')).toBe(true);
  });

  it('requires exactly three security questions', () => {
    expect(registerSchema.safeParse({ ...validRegistration, securityQuestions: validRegistration.securityQuestions.slice(0, 2) }).success).toBe(false);
  });

  it('rejects duplicate security questions', () => {
    const duplicateQuestions = [
      validRegistration.securityQuestions[0],
      validRegistration.securityQuestions[0],
      validRegistration.securityQuestions[2],
    ];
    expect(registerSchema.safeParse({ ...validRegistration, securityQuestions: duplicateQuestions }).success).toBe(false);
  });

  it('requires all security question answers', () => {
    const securityQuestions = validRegistration.securityQuestions.map((item, index) => index === 1 ? { ...item, answer: ' ' } : item);
    expect(registerSchema.safeParse({ ...validRegistration, securityQuestions }).success).toBe(false);
  });

  it('requires terms acceptance', () => {
    expect(registerSchema.safeParse({ ...validRegistration, termsAccepted: false }).success).toBe(false);
  });

  it('requires a selected plan', () => {
    expect(registerSchema.safeParse({ ...validRegistration, selectedPlan: '' }).success).toBe(false);
  });
});

describe('forgotEmailSchema', () => {
  it('accepts a valid recovery email', () => {
    expect(forgotEmailSchema.safeParse({ forgotEmail: 'user@example.com' }).success).toBe(true);
  });

  it('rejects an invalid recovery email', () => {
    expect(forgotEmailSchema.safeParse({ forgotEmail: 'invalid-email' }).success).toBe(false);
  });
});

describe('resetPasswordSchema', () => {
  const validReset = { forgotAnswer: 'Delhi', newPassword: 'NewStrong@123', confirmNewPassword: 'NewStrong@123' };

  it('accepts valid recovery answer and matching strong passwords', () => {
    expect(resetPasswordSchema.safeParse(validReset).success).toBe(true);
  });

  it('rejects empty recovery answer', () => {
    expect(resetPasswordSchema.safeParse({ ...validReset, forgotAnswer: '' }).success).toBe(false);
  });

  it('rejects mismatched new passwords', () => {
    expect(resetPasswordSchema.safeParse({ ...validReset, confirmNewPassword: 'OtherStrong@123' }).success).toBe(false);
  });

  it('rejects a weak new password', () => {
    expect(resetPasswordSchema.safeParse({ ...validReset, newPassword: 'weak', confirmNewPassword: 'weak' }).success).toBe(false);
  });
});

describe('contactSchema', () => {
  const validContact = { name: 'Aarav Sharma', email: 'aarav@example.com', subject: 'feedback', message: 'I would like to share feedback.' };

  it('accepts valid contact form data', () => {
    expect(contactSchema.safeParse(validContact).success).toBe(true);
  });

  it('rejects a name shorter than two characters', () => {
    expect(contactSchema.safeParse({ ...validContact, name: 'A' }).success).toBe(false);
  });

  it('rejects an invalid email address', () => {
    expect(contactSchema.safeParse({ ...validContact, email: 'bad-email' }).success).toBe(false);
  });

  it('requires a selected subject', () => {
    expect(contactSchema.safeParse({ ...validContact, subject: '' }).success).toBe(false);
  });

  it('rejects messages shorter than ten characters', () => {
    expect(contactSchema.safeParse({ ...validContact, message: 'Too short' }).success).toBe(false);
  });

  it('rejects messages longer than 1000 characters', () => {
    expect(contactSchema.safeParse({ ...validContact, message: 'x'.repeat(1001) }).success).toBe(false);
  });
});
