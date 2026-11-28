export const scenarios = [
  {
    title: 'A request for your password',
    message: 'A message claiming to be from the Willow Club says Alex must reply with a password to keep the account open.',
    choices: ['Reply with the password', 'Check with the club using its known contact details'],
    safe: 'Check with the club using its known contact details',
    hint: 'Do not send a password in a message. How else could Alex check?',
    why: 'Alex kept the password private and checked through a contact already known to be genuine.',
  },
  {
    title: 'An unexpected parcel fee',
    message: 'A text about a parcel asks Alex to pay a small fee today. Alex was not expecting a delivery.',
    choices: ['Check in the delivery company’s official app', 'Pay through the text message'],
    safe: 'Check in the delivery company’s official app',
    hint: 'Even a small payment can expose card details. Check without using the message.',
    why: 'Opening the official app independently avoids a payment page chosen by the sender.',
  },
  {
    title: 'An unexpected support call',
    message: 'A caller says Alex’s computer needs urgent repairs and asks to control it remotely.',
    choices: ['Give the caller control', 'Hang up and contact trusted support independently'],
    safe: 'Hang up and contact trusted support independently',
    hint: 'A surprise caller should not control the computer. What could Alex do instead?',
    why: 'Ending the call keeps Alex in control. If help is needed, Alex can use trusted support details.',
  },
] as const;
