import fetch from 'node-fetch';
import dotenv from 'dotenv';
dotenv.config();


const WHATSAPP_API_URL = process.env.WHATSAPP_API_URL;
// Use an environment variable for the token. Never commit long-lived tokens to source.
const WHATSAPP_API_TOKEN = process.env.WHATSAPP_API_TOKEN;
//process.env.WHATSAPP_API_TOKEN;
const MAIN_MENU_DELAY_MS = process.env.MAIN_MENU_DELAY_MS;

if (!WHATSAPP_API_TOKEN) {
  console.error('\nERROR: WHATSAPP_API_TOKEN is not set.\n' +
    'Set the environment variable WHATSAPP_API_TOKEN before running the server.\n' +
    'On Windows PowerShell run: $env:WHATSAPP_API_TOKEN = "<your-token>"\n');
}

import users from './mockData.js';

const mainMenuMessage = {
  type: 'interactive',
  interactive: {
    type: 'list',
    header: {
      type: 'text',
      text: `${process.env.COMPANY_NAME} Services`
    },
    body: {
      text: 'Please select from the following options:'
    },
    action: {
      button: 'Menu',
      sections: [
        {
          title: 'Account Services',
          rows: [
            { id: 'balance_enquiry', title: 'Check Balance' },
            { id: 'mini_statement', title: 'Mini Statement' },
            { id: 'account_summary', title: 'Account Summary' }
          ]
        },
        {
          title: 'Card Services',
          rows: [
            { id: 'card_management', title: 'Card Management' },
            { id: 'card_status', title: 'Card Status' }
          ]
        },
        {
          title: 'Fund Transfers',
          rows: [
            { id: 'transfer_own', title: 'Transfer Own Account' },
            { id: 'transfer_payee', title: 'Transfer to Payee' }
          ]
        },
        {
          title: 'Service Requests',
          rows: [
            { id: 'cheque_request', title: 'Cheque Book Request' },
            { id: 'statement_request', title: 'Statement Request' }
          ]
        }
      ]
    }
  }
};

const cardManagementMessage = {
  type: 'interactive',
  interactive: {
    type: 'button',
    body: {
      text: 'Card Management Options:'
    },
    action: {
      buttons: [
        { type: 'reply', reply: { id: 'block_card', title: 'Block Card' } },
        { type: 'reply', reply: { id: 'unblock_card', title: 'Unblock Card' } },
        { type: 'reply', reply: { id: 'new_card', title: 'Request New Card' } }
      ]
    }
  }
};

async function sendWhatsAppMessage(to, message) {
  const body = {
    messaging_product: 'whatsapp',
    to, 
    ...message,
  };

  if (!WHATSAPP_API_TOKEN) {
    // Fail fast with descriptive error
    const msg = 'WHATSAPP_API_TOKEN not configured; cannot send message';
    console.error(msg);
    throw new Error(msg);
  }

  const response = await fetch(WHATSAPP_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${WHATSAPP_API_TOKEN}`,
    },
    body: JSON.stringify(body),
  });

  // If API returns an error, include helpful guidance for token expiry (OAuth code 190)
  if (!response.ok) {
    let errorData;
    try {
      errorData = await response.json();
    } catch (e) {
      throw new Error(`WhatsApp API error: HTTP ${response.status}`);
    }

    // Common Facebook Graph API error shape: { error: { message, type, code, error_subcode } }
    const fbError = errorData?.error;
    if (fbError) {
      const code = fbError.code;
      // 190 = OAuthException (invalid/expired token)
      if (code === 190) {
        console.error('WhatsApp API OAuth error (code 190): Access token may be expired or invalid.');
        console.error('fb error:', JSON.stringify(fbError));
        console.error('Action: Refresh or replace your WHATSAPP_API_TOKEN (generate a new one in Facebook Developers or use a long-lived token).');

        // throw a descriptive error which upper layers can catch
        const hint = 'Access token expired/invalid. Refresh the token and set WHATSAPP_API_TOKEN environment variable.';
        throw new Error(`WhatsApp API OAuth error (code 190): ${fbError.message} - ${hint}`);
      }
    }

    // Unknown error; include response body
    throw new Error(`WhatsApp API error: ${JSON.stringify(errorData)}`);
  }

  return response.json();
}

// Handle webhook and sending messages
export default async function handler(req, res) {
  if (req.method === 'POST') {
    const body = req.body;

    // Handle WhatsApp webhook for incoming messages
    if (body?.entry?.[0]?.changes?.[0]?.value?.messages) {
      const message = body.entry[0].changes[0].value.messages[0];
      const from = message.from;
      console.log('Received message from', from, ':', JSON.stringify(message, null, 2));
      
      // Find user in our mock database
      const user = users.find(u => u.phoneNumber === from.replace('91', ''));
      console.log("user", user);
      console.log("message", message);
      if (!user?.isRegistered && message.type === 'text' && message.text.body.toLowerCase() !== 'hi') {
        await sendWhatsAppMessage(from, {
          text: { 
            body: `Please start by saying "Hi" to register for ${process.env.COMPANY_NAME} WhatsApp Banking.` 
          }
        });
        return res.status(200).send('EVENT_RECEIVED');
      }

      if (message.type === 'text' && message.text.body.toLowerCase() === 'hi') {
        if (!user?.isRegistered) {
          await sendWhatsAppMessage(from, {
            text: { 
              body: `Welcome to ${process.env.COMPANY_NAME} WhatsApp Banking! Our records indicate that this mobile number is not registered for our WhatsApp banking services. Please contact our Customer Support team for assistance.\n\n📞 Customer Support: ${process.env.CUSTOMER_SUPPORT_NUMBER || "1800-123-4567"}`
            }
          });
        } else {
          await sendWhatsAppMessage(from, mainMenuMessage);
        }
      } else if (message.type === 'interactive') {
        const interactionId = message.interactive.button_reply?.id || message.interactive.list_reply?.id;

        switch (interactionId) {
          case 'balance_enquiry':
            const balanceMsg = user.accounts.map(acc => 
              `Account ${acc.accountNumber} (${acc.type}): $${acc.balance.toLocaleString()}`
            ).join('\n');
            await sendWhatsAppMessage(from, {
              text: { body: `Your Account Balances:\n${balanceMsg}` }
            });
            // Return to main menu after showing balances
             await new Promise(resolve => setTimeout(resolve, MAIN_MENU_DELAY_MS));
            await sendWhatsAppMessage(from, mainMenuMessage);
            break;

          case 'mini_statement':
            const transactionList = user.transactions
              .slice(0, 5)
              .map(t => `${t.date}: ${t.description} - $${Math.abs(t.amount)} ${t.amount < 0 ? 'DR' : 'CR'}`)
              .join('\n');
            await sendWhatsAppMessage(from, {
              text: { body: `Last 5 Transactions:\n${transactionList}` }
            });
            // Return to main menu after showing mini statement
            // Wait for 2 seconds before sending the main menu
            await new Promise(resolve => setTimeout(resolve, MAIN_MENU_DELAY_MS));
            await sendWhatsAppMessage(from, mainMenuMessage);
            break;

          case 'account_summary':
            const summary = `Account Summary for ${user.name}\n` +
              `Total Accounts: ${user.accounts.length}\n` +
              `Total Balance: $${user.accounts.reduce((sum, acc) => sum + acc.balance, 0).toLocaleString()}\n` +
              `Registered Payees: ${user.registeredPayees.length}\n` +
              `Active Cards: ${user.cards.filter(c => c.status === 'Active').length}`;
            await sendWhatsAppMessage(from, {
              text: { body: summary }
            });
            // Return to main menu after showing account summary
            await new Promise(resolve => setTimeout(resolve, MAIN_MENU_DELAY_MS));
            await sendWhatsAppMessage(from, mainMenuMessage);
            break;

          case 'card_management':
            await sendWhatsAppMessage(from, cardManagementMessage);
            break;

          case 'card_status':
            const cardStatus = user.cards.map(card => 
              `Card: ${card.cardNumber}\nStatus: ${card.status}\nExpiry: ${card.expiryDate}\n${
                card.replacementStatus ? `Replacement: ${card.replacementStatus}` : ''}`
            ).join('\n\n');
            await sendWhatsAppMessage(from, {
              text: { body: `Card Status:\n${cardStatus}` }
            });
            // Return to main menu after showing card status
            await new Promise(resolve => setTimeout(resolve, MAIN_MENU_DELAY_MS));
            await sendWhatsAppMessage(from, mainMenuMessage);
            break;

          case 'block_card':
            await sendWhatsAppMessage(from, {
              text: { body: 'Your card has been blocked for security. Please contact our customer care for more information.' }
            });
            // Return to main menu after blocking card
            await new Promise(resolve => setTimeout(resolve, MAIN_MENU_DELAY_MS));
            await sendWhatsAppMessage(from, mainMenuMessage);
            break;

          case 'unblock_card':
            // Show list of blocked cards to the user
            const blockedCards = user.cards.filter(c => c.status === 'Blocked');
            if (!blockedCards.length) {
              await sendWhatsAppMessage(from, {
                text: { body: 'You do not have any blocked cards to unblock.' }
              });
              await new Promise(resolve => setTimeout(resolve, MAIN_MENU_DELAY_MS));
              await sendWhatsAppMessage(from, mainMenuMessage);
            } else {
              await sendWhatsAppMessage(from, {
                type: 'interactive',
                interactive: {
                  type: 'list',
                  header: { type: 'text', text: 'Unblock Card' },
                  body: { text: 'Select the card you want to unblock:' },
                  action: {
                    button: 'Select Card',
                    sections: [{
                      title: 'Blocked Cards',
                      rows: blockedCards.map(card => ({
                        id: `unblock_card_${card.cardNumber}`,
                        title: `${card.type} • **** ${card.cardNumber.slice(-4)}`,
                        description: `Expiry: ${card.expiryDate} | Status: ${card.status}`
                      }))
                    }]
                  }
                }
              });
            }
            break;

          case 'new_card':
            const eligibleCards = user.cards.filter(card => 
              !card.replacementStatus && 
              card.status !== 'Blocked' && 
              !card.issuedWithinLastMonth
            );
            
            if (eligibleCards.length === 0) {
              await sendWhatsAppMessage(from, {
                text: { 
                  body: 'You are not eligible for a new card at this time. This could be because:\n' +
                        '- You recently received a new card\n' +
                        '- You have a pending card request\n' +
                        '- Your existing cards are blocked\n\n' +
                        'Please contact our customer care for assistance.'
                }
              });
              // Return to main menu after informing ineligibility
              await new Promise(resolve => setTimeout(resolve, MAIN_MENU_DELAY_MS));
              await sendWhatsAppMessage(from, mainMenuMessage);
            } else {
              // Create an interactive message to select card type
              await sendWhatsAppMessage(from, {
                type: 'interactive',
                interactive: {
                  type: 'list',
                  header: {
                    type: 'text',
                    text: 'New Card Request'
                  },
                  body: {
                    text: 'Please select the type of card you would like to request:'
                  },
                  action: {
                    button: 'Select Card',
                    sections: [{
                      title: 'Available Card Types',
                      rows: [
                        { id: 'debit_card', title: 'Debit Card' },
                        { id: 'credit_card', title: 'Credit Card' },
                        { id: 'business_card', title: 'Business Card' }
                      ]
                    }]
                  }
                }
              });
            }
            break;

          case 'debit_card':
          case 'credit_card':
          case 'business_card':
            const cardType = interactionId.replace('_', ' ').replace(/(^\w|\s\w)/g, l => l.toUpperCase());
            await sendWhatsAppMessage(from, {
              text: { 
                body: `Thank you for requesting a new ${cardType}.\n\n` +
                      'Your request has been registered. Our team will review your application and contact you within 2 business days.\n\n' +
                      'Reference Number: ' + Math.random().toString(36).substring(2, 10).toUpperCase()
              }
            });
            // Return to main menu after registering new card request
            await new Promise(resolve => setTimeout(resolve, MAIN_MENU_DELAY_MS));
            await sendWhatsAppMessage(from, mainMenuMessage);
            break;

          case 'transfer_own':
            if (user.accounts.length < 2) {
              await sendWhatsAppMessage(from, {
                text: { 
                  body: 'You need at least two accounts to make an own account transfer. Please contact our customer care to open additional accounts.'
                }
              });
              await new Promise(resolve => setTimeout(resolve, MAIN_MENU_DELAY_MS));
              await sendWhatsAppMessage(from, mainMenuMessage);
              break;
            }

            // Create an interactive list for destination account selection first
            await sendWhatsAppMessage(from, {
              type: 'interactive',
              interactive: {
                type: 'list',
                header: {
                  type: 'text',
                  text: 'Fund Transfer'
                },
                body: {
                  text: '💳 Select the destination account for your transfer:'
                },
                action: {
                  button: 'Select Account',
                  sections: [{
                    title: 'Your Accounts',
                    rows: user.accounts.map((acc) => ({
                      id: `own_dst_${acc.accountNumber}`,
                      title: `${acc.type} Account`,
                      description: `${acc.accountNumber} | $${acc.balance.toLocaleString()}`
                    }))
                  }]
                }
              }
            });
            break;

          case 'transfer_payee':
            if (!user.registeredPayees?.length) {
              await sendWhatsAppMessage(from, {
                text: { 
                  body: 'You don\'t have any registered payees. Please add payees through our mobile app or visit your nearest branch.'
                }
              });
              await new Promise(resolve => setTimeout(resolve, MAIN_MENU_DELAY_MS));
              await sendWhatsAppMessage(from, mainMenuMessage);
              break;
            }

            // Create an interactive list for payee selection
            await sendWhatsAppMessage(from, {
              type: 'interactive',
              interactive: {
                type: 'list',
                header: {
                  type: 'text',
                  text: 'Fund Transfer'
                },
                body: {
                  text: '👥 Select the beneficiary for your transfer:'
                },
                action: {
                  button: 'Select Payee',
                  sections: [{
                    title: 'Registered Payees',
                    rows: user.registeredPayees.map((p) => ({
                      id: `payee_${p.accountNumber}`,
                      title: p.name,
                      description: `${p.bankName} | ${p.accountNumber}`
                    }))
                  }]
                }
              }
            });
            break;

          // Handle destination account selection for own transfer
          case (interactionId.match(/^own_dst_[A-Za-z0-9-]+/) || {}).input:
            const destAccNum = interactionId.replace('own_dst_', '');
            const destAcc = user.accounts.find(acc => acc.accountNumber === destAccNum);
            
            // Store destination in session
            user.currentTransfer = { 
              type: 'own',
              destinationAccount: destAccNum,
              destinationType: destAcc.type
            };
            
            // Show source account selection, excluding the destination account
            await sendWhatsAppMessage(from, {
              type: 'interactive',
              interactive: {
                type: 'list',
                header: {
                  type: 'text',
                  text: 'Fund Transfer'
                },
                body: {
                  text: `🎯 Transfer to: ${destAcc.type} Account (${destAccNum})\n\n💰 Select the source account:`
                },
                action: {
                  button: 'Select Account',
                  sections: [{
                    title: 'Available Accounts',
                    rows: user.accounts
                      .filter(acc => acc.accountNumber !== destAccNum)
                      .map(acc => ({
                        id: `own_src_${acc.accountNumber}_to_${destAccNum}`,
                        title: `${acc.type} Account`,
                        description: `${acc.accountNumber} | $${acc.balance.toLocaleString()}`
                      }))
                  }]
                }
              }
            });
            break;

          // Handle source account selection for own transfer
          case (interactionId.match(/^own_src_[A-Za-z0-9-]+_to_[A-Za-z0-9-]+/) || {}).input:
            const [ownSrcNum, ownDstNum] = interactionId.replace('own_src_', '').split('_to_');
            const ownSourceAcc = user.accounts.find(acc => acc.accountNumber === ownSrcNum);
            const ownDestAcc = user.accounts.find(acc => acc.accountNumber === ownDstNum);

            // Store complete transfer details
            user.currentTransfer = {
              ...user.currentTransfer,
              sourceAccount: ownSrcNum,
              sourceType: ownSourceAcc.type
            };

            await sendWhatsAppMessage(from, {
              text: { 
                body: `📤 From: ${ownSourceAcc.type} Account (${ownSrcNum})\n` +
                      `💰 Available Balance: $${ownSourceAcc.balance.toLocaleString()}\n` +
                      `📥 To: ${ownDestAcc.type} Account (${ownDstNum})\n\n` +
                      `💸 Enter amount in format: "transfer amount $XXXX"`
              }
            });
            break;

          // Handle payee selection for payee transfer
          case (interactionId.match(/^payee_[A-Za-z0-9-]+/) || {}).input:
            const payeeAccNum = interactionId.replace('payee_', '');
            const selectedPayee = user.registeredPayees.find(p => p.accountNumber === payeeAccNum);

            // Store payee in session
            user.currentTransfer = {
              type: 'payee',
              destinationAccount: payeeAccNum,
              payeeName: selectedPayee.name,
              bankName: selectedPayee.bankName
            };

            // Show source account selection for payee transfer
            await sendWhatsAppMessage(from, {
              type: 'interactive',
              interactive: {
                type: 'list',
                header: {
                  type: 'text',
                  text: 'Fund Transfer'
                },
                body: {
                  text: `🎯 Transfer to: ${selectedPayee.name}\n📍 Bank: ${selectedPayee.bankName}\n\n💰 Select the source account:`
                },
                action: {
                  button: 'Select Account',
                  sections: [{
                    title: 'Your Accounts',
                    rows: user.accounts.map(acc => ({
                      id: `pay_src_${acc.accountNumber}_to_${payeeAccNum}`,
                      title: `${acc.type} Account`,
                      description: `${acc.accountNumber} | $${acc.balance.toLocaleString()}`
                    }))
                  }]
                }
              }
            });
            break;

          // Handle source account selection for payee transfer
          case (interactionId.match(/^pay_src_[A-Za-z0-9-]+_to_[A-Za-z0-9-]+/) || {}).input:
            const [srcNum, payNum] = interactionId.replace('pay_src_', '').split('_to_');
            const payee = user.registeredPayees.find(p => p.accountNumber === payNum);
            const sourceAccount = user.accounts.find(acc => acc.accountNumber === srcNum);

            // Store complete transfer details
            user.currentTransfer = {
              ...user.currentTransfer,
              sourceAccount: srcNum,
              sourceType: sourceAccount.type
            };

            await sendWhatsAppMessage(from, {
              text: { 
                body: `📤 From: ${sourceAccount.type} Account (${srcNum})\n` +
                      `💰 Available Balance: $${sourceAccount.balance.toLocaleString()}\n` +
                      `📥 To: ${payee.name}\n` +
                      `🏦 Bank: ${payee.bankName}\n` +
                      `📇 Account: ${payee.accountNumber}\n\n` +
                      `💸 Enter amount in format: "transfer amount $XXXX"`
              }
            });
            break;

          // Handle unblock card selection from the unblock_card list
          case (interactionId.match(/^unblock_card_[A-Za-z0-9-]+/) || {}).input:
            const cardNumToUnblock = interactionId.replace('unblock_card_', '');
            const cardToUnblock = user.cards.find(c => c.cardNumber === cardNumToUnblock);

            if (!cardToUnblock) {
              await sendWhatsAppMessage(from, {
                text: { body: '⚠️ Selected card not found. Please try again.' }
              });
              await new Promise(resolve => setTimeout(resolve, MAIN_MENU_DELAY_MS));
              await sendWhatsAppMessage(from, mainMenuMessage);
              break;
            }

            if (cardToUnblock.status !== 'Blocked') {
              await sendWhatsAppMessage(from, {
                text: { body: `The selected card (**** ${cardToUnblock.cardNumber.slice(-4)}) is not blocked.` }
              });
              await new Promise(resolve => setTimeout(resolve, MAIN_MENU_DELAY_MS));
              await sendWhatsAppMessage(from, mainMenuMessage);
              break;
            }

            // Unblock the card in our mock data
            cardToUnblock.status = 'Blocked';
            // Optionally clear any flags related to blocking
            if (cardToUnblock.blockReason) delete cardToUnblock.blockReason;

            await sendWhatsAppMessage(from, {
              text: { body: `✅ Your card ending ${cardToUnblock.cardNumber.slice(-4)} has been unblocked and is now active.` }
            });

            // Return to main menu
            await new Promise(resolve => setTimeout(resolve, MAIN_MENU_DELAY_MS));
            await sendWhatsAppMessage(from, mainMenuMessage);
            break;

          case 'cheque_request':
            const chequeStatus = user?.pendingRequests?.chequeBook 
              ? `You already have a ${user?.pendingRequests?.chequeBook} cheque book request.`
              : 'Your cheque book request has been submitted. You will receive it within 7 working days.';
            await sendWhatsAppMessage(from, {
              text: { body: chequeStatus }
            });
            // Return to main menu after handling cheque request
            await new Promise(resolve => setTimeout(resolve, MAIN_MENU_DELAY_MS));
            await sendWhatsAppMessage(from, mainMenuMessage);
            break;

          case 'statement_request':
            await sendWhatsAppMessage(from, {
              text: { body: 'Your account statement will be sent to your registered email address shortly.' }
            });
            // Return to main menu after handling statement request
            await new Promise(resolve => setTimeout(resolve, MAIN_MENU_DELAY_MS));
            await sendWhatsAppMessage(from, mainMenuMessage);
            break;

          case (interactionId.match(/^confirm_transfer_/) || {}).input:
            const transferRef = interactionId.replace('confirm_transfer_', '');
            
            if (!user.currentTransfer || user.currentTransfer.reference !== transferRef) {
              await sendWhatsAppMessage(from, {
                text: { body: '⚠️ Transfer session expired. Please start the transfer process again.' }
              });
              await new Promise(resolve => setTimeout(resolve, MAIN_MENU_DELAY_MS));
              await sendWhatsAppMessage(from, mainMenuMessage);
              break;
            }

            // Here you would typically make the actual transfer in your banking system
            const transferType = user.currentTransfer.type === 'own' ? 'Own Account Transfer' : 'Payee Transfer';
            const successMessage = 
              `✅ Transfer Successful!\n\n` +
              `${transferType}\n` +
              `💰 Amount: $${user.currentTransfer.amount.toLocaleString()}\n` +
              `🔖 Reference: ${transferRef}\n\n` +
              `📱 A confirmation SMS has been sent to your registered mobile number.\n` +
              `📧 Transaction receipt will be emailed shortly.`;

            await sendWhatsAppMessage(from, {
              text: { body: successMessage }
            });

            // Clear transfer session
            delete user.currentTransfer;

            // Reset to main menu after successful transfer
            await new Promise(resolve => setTimeout(resolve, MAIN_MENU_DELAY_MS));
            await sendWhatsAppMessage(from, mainMenuMessage);
            break;

          case 'cancel_transfer':
            // Clear transfer session
            delete user.currentTransfer;
            
            await sendWhatsAppMessage(from, {
              text: { body: '❌ Transfer cancelled. You can start a new transfer from the main menu.' }
            });
            await new Promise(resolve => setTimeout(resolve, MAIN_MENU_DELAY_MS));
            await sendWhatsAppMessage(from, mainMenuMessage);
            break;

          default:
            await sendWhatsAppMessage(from, {
              text: { body: 'Please select a valid option from the menu.' }
            });
            await new Promise(resolve => setTimeout(resolve, MAIN_MENU_DELAY_MS));
            await sendWhatsAppMessage(from, mainMenuMessage);
        }
      } else if (message.type === 'text' && !isNaN(message.text.body) && message.text.body.length === 10) {
        // Handle mobile number verification
        const mobileNumber = message.text.body;
        const userExists = users.find(u => u.phoneNumber === mobileNumber);
        
        if (userExists) {
          await sendWhatsAppMessage(from, {
            text: { body: `Mobile number verified successfully! Welcome to ${process.env.COMPANY_NAME} WhatsApp Banking.` }
          });
          await sendWhatsAppMessage(from, mainMenuMessage);
        } else {
          await sendWhatsAppMessage(from, {
            text: { body: 'Sorry, this mobile number is not registered with us. Please contact our customer care for assistance.' }
          });
          // Return to main menu after informing user the mobile is not registered
          await new Promise(resolve => setTimeout(resolve, MAIN_MENU_DELAY_MS));
          await sendWhatsAppMessage(from, mainMenuMessage);
        }
      } else if (message.type === 'text' && message.text.body.toLowerCase().startsWith('transfer amount')) {
        // Handle transfer amount input
        if (!user.currentTransfer?.sourceAccount || !user.currentTransfer?.destinationAccount) {
          await sendWhatsAppMessage(from, {
            text: { body: '⚠️ Transfer session expired. Please start the transfer process again.' }
          });
          await new Promise(resolve => setTimeout(resolve, MAIN_MENU_DELAY_MS));
          await sendWhatsAppMessage(from, mainMenuMessage);
          return res.status(200).send('EVENT_RECEIVED');
        }

        //const amountMatch = message.text.body.match(/`$`(\d+)/);
        const amountMatch = message.text.body.match(/\$(\d+)/);
        if (!amountMatch) {
          await sendWhatsAppMessage(from, {
            text: { body: '❌ Invalid format. Please enter the amount as: "transfer amount $XXXX"' }
          });
          return res.status(200).send('EVENT_RECEIVED');
        }

        const amount = parseInt(amountMatch[1]);
        if (isNaN(amount) || amount <= 0) {
          await sendWhatsAppMessage(from, {
            text: { body: '❌ Please enter a valid amount greater than $0.' }
          });
          return res.status(200).send('EVENT_RECEIVED');
        }

        const sourceAcc = user.accounts.find(acc => acc.accountNumber === user.currentTransfer.sourceAccount);
        if (amount > sourceAcc.balance) {
          await sendWhatsAppMessage(from, {
            text: { body: '❌ Insufficient balance for this transfer.' }
          });
          return res.status(200).send('EVENT_RECEIVED');
        }

        // Generate a unique transaction reference number
        const transactionRef = 'TXN' + Math.random().toString(36).substring(2, 10).toUpperCase();
        user.currentTransfer.amount = amount;
        user.currentTransfer.reference = transactionRef;

        // Prepare confirmation details based on transfer type
        let confirmationText;
        if (user.currentTransfer.type === 'own') {
          confirmationText = 
            `🔄 Own Account Transfer\n\n` +
            `📤 From: ${user.currentTransfer.sourceType} Account\n` +
            `💳 Account: ${user.currentTransfer.sourceAccount}\n\n` +
            `📥 To: ${user.currentTransfer.destinationType} Account\n` +
            `💳 Account: ${user.currentTransfer.destinationAccount}\n\n` +
            `💰 Amount: $${amount.toLocaleString()}\n` +
            `🔖 Reference: ${transactionRef}`;
        } else {
          confirmationText = 
            `💸 Payee Transfer\n\n` +
            `📤 From: ${user.currentTransfer.sourceType} Account\n` +
            `💳 Account: ${user.currentTransfer.sourceAccount}\n\n` +
            `📥 To: ${user.currentTransfer.payeeName}\n` +
            `🏦 Bank: ${user.currentTransfer.bankName}\n` +
            `💳 Account: ${user.currentTransfer.destinationAccount}\n\n` +
            `💰 Amount: $${amount.toLocaleString()}\n` +
            `🔖 Reference: ${transactionRef}`;
        }

        // Send confirmation message
        await sendWhatsAppMessage(from, {
          type: 'interactive',
          interactive: {
            type: 'button',
            body: {
              text: `${confirmationText}\n\nPlease confirm this transfer:`
            },
            action: {
              buttons: [
                {
                  type: 'reply',
                  reply: {
                    id: `confirm_transfer_${transactionRef}`,
                    title: '✅ Confirm'
                  }
                },
                {
                  type: 'reply',
                  reply: {
                    id: 'cancel_transfer',
                    title: '❌ Cancel'
                  }
                }
              ]
            }
          }
        });
      } else {
        // For any other message, show the main menu
        //await new Promise(resolve => setTimeout(resolve, MAIN_MENU_DELAY_MS));
        await sendWhatsAppMessage(from, mainMenuMessage);
      }

      return res.status(200).send('EVENT_RECEIVED');
    }

    // Challenge verification for webhook setup (WhatsApp webhook verification)
    if (req.query['hub.challenge']) {
      return res.status(200).send(req.query['hub.challenge']);
    }

    res.status(404).send('Not Found');
  } else if (req.method === 'GET') {
    // Webhook verification
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode && token === process.env.WHATSAPP_VERIFY_TOKEN) {  // process.env.WHATSAPP_VERIFY_TOKEN
      return res.status(200).send(challenge);
    } else {
      return res.status(403).send('Forbidden');
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
