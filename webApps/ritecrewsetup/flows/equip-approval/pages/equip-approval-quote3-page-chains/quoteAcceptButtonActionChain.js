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

  class quoteAcceptButtonActionChain extends ActionChain {

    /**
     * @param {Object} context
     */
    async run(context) {
      const { $page, $flow, $application, $constants, $variables } = context;
 let obj = {
          "p_rental_reservation_number": $flow.variables.selectedReservationNumber

        };
      const loadingDialogOpen = await Actions.callComponentMethod(context, {
        selector: '#loadingDialog',
        method: 'open',
      });

        const response = await Actions.callRest(context, {
          endpoint: 'TimeRite_Ords_Service/postEQPRent_CustAcceptance',
          body: obj,
        });

        if (response.ok) {
          await Actions.fireNotificationEvent(context, {
            summary: 'The quote has been accepted successfully',
            type: 'confirmation',
            displayMode: 'transient',
            message: $flow.variables.selectedReservationNumber,
          });
        } else {
          await Actions.fireNotificationEvent(context, {
            summary: 'Failed To Accept Quote',
            displayMode: 'transient',
            type: 'error',
          });

        }

      const loadingDialogClose = await Actions.callComponentMethod(context, {
        selector: '#loadingDialog',
        method: 'close',
      });


    }
  }

  return quoteAcceptButtonActionChain;
});
