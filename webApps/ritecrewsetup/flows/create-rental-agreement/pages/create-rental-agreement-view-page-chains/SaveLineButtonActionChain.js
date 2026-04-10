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

  class SaveLineButtonActionChain extends ActionChain {

    /**
     * @param {Object} context
     * @param {Object} params
     * @param {object} params.event
     * @param {any} params.originalEvent
     */
    async run(context, { event, originalEvent }) {
      const { $page, $flow, $application, $constants, $variables, $functions } = context;

      const validateGroup = await $application.functions.validateGroup('lineValidation');

      if (validateGroup==="valid") {

        const loadingDialogOpen = await Actions.callComponentMethod(context, {
          selector: '#loadingDialog',
          method: 'open',
        });

        const createAgrLines = await $functions.createAgrLines($variables.addlineObj, $variables.selectedRow.agreement_id);

        const response = await Actions.callRest(context, {
          endpoint: 'TimeRite_Ords_Service/postEQPRite_AgreementLines',
          body: createAgrLines,
        });

        if (response.ok) {
          await Actions.fireNotificationEvent(context, {
            summary: 'Data saved successfully',
            type: 'confirmation',
            displayMode: 'transient',
          });
             const response1 = await Actions.callRest(context, {
            endpoint: 'TimeRite_Ords_Service/getEQPRite_AgreementLines',
            uriParams: {
              'p_agreement_id': $variables.selectedRow.agreement_id ,
            },
          });

          $variables.linesAdp.data = response1.body.items;
        }else{
          await Actions.fireNotificationEvent(context, {
            summary: 'Failed to save data',
            type: 'error',
            displayMode: 'transient',
          });
          
        }

        const loadingDialogClose = await Actions.callComponentMethod(context, {
          selector: '#loadingDialog',
          method: 'close',
        });
      }else{
        await Actions.fireNotificationEvent(context, {
          summary: 'Please fill all required fields',
          type: 'error',
          displayMode: 'transient',
        });
        
      }
    }
  }

  return SaveLineButtonActionChain;
});
