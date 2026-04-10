define([
  'vb/action/actionChain',
  'vb/action/actions',
  'vb/action/actionUtils',
], (
  ActionChain,
  Actions,
  ActionUtils
) => {
  'use strict';

  class submitBtnAction extends ActionChain {

    /**
     * @param {Object} context
     */
    async run(context) {
      const { $page, $flow, $application, $constants, $variables } = context;

 let hasError = false;

      for (let i = 0; i < $variables.updateQuote.length; i++) {
        const item = $variables.updateQuote[i];

        const callFunction = {
          "p_res_number": $flow.variables.selectedReservationNumber,
          "p_eqp_number": item.equipment_number,
          "p_eqp_id": item.equipment_id,
          "p_quote_amount": item.quoteAmount,
          "p_tax_amount": item.taxAmount,
          "p_customer_number": 40004000,
          "p_status": 'Quote Generated',
          "p_bill_freq": item.billFrequency
        };

        const response = await Actions.callRest(context, {
          endpoint: 'TimeRite_Ords_Service/putQuoteDetails',
          body: callFunction,
        });

        if (!response.ok) {
          hasError = true;
          break;
        }
      }

      if (hasError) {
        await Actions.fireNotificationEvent(context, {
          type: 'error',
          summary: 'Failed to save Rental Estimate.',
        });
      } else {
        await Actions.fireNotificationEvent(context, {
          type: 'confirmation',
          summary: 'Rental Estimate Saved Successfully',
        });

        await Actions.navigateBack(context, {
        });
      }




    }
  }

  return submitBtnAction;
});
