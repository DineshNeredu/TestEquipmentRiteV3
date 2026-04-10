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

  class eqpupdateButtonActionChain6 extends ActionChain {

    /**
     * @param {Object} context
     * @param {Object} params
     * @param {object} params.event
     * @param {any} params.originalEvent
     * @param {any} params.key
     * @param {number} params.index
     * @param {any} params.current
     */
    async run(context, { event, originalEvent, key, index, current }) {
      const { $page, $flow, $application, $constants, $variables, $functions } = context;

      const updatelinesPayload = await $functions.updatelinesPayload(current.row, $application.variables.user ||  $application.user.username);

      if (updatelinesPayload) {

        const loadingDialogOpen = await Actions.callComponentMethod(context, {
          selector: '#loadingDialog',
          method: 'open',
        });

        const response = await Actions.callRest(context, {
          endpoint: 'TimeRite_Ords_Service/putEQPRite_TemplateLinesDetails',
          uriParams: {
            'p_template_eqp_id': current.row.template_eqp_id,
          },
          body: updatelinesPayload,
        });

        if (response.ok) {
          const loadingDialogClose2 = await Actions.callComponentMethod(context, {
            selector: '#loadingDialog',
            method: 'close',
          });

          await Actions.fireNotificationEvent(context, {
            summary: 'Equipment Updated',
            type: 'confirmation',
            displayMode: 'transient',
          });
        }else{
          const loadingDialogClose = await Actions.callComponentMethod(context, {
            selector: '#loadingDialog',
            method: 'close',
          });

          await Actions.fireNotificationEvent(context, {
            summary: 'Failed To Update Equipment',
            type: 'error',
            displayMode: 'transient',
          });
          
        }
      }
    }
  }

  return eqpupdateButtonActionChain6;
});
