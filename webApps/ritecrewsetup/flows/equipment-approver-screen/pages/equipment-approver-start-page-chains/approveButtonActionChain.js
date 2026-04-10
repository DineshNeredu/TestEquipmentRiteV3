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

  class approveButtonActionChain extends ActionChain {

    /**
     * @param {Object} context
     * @param {Object} params
     * @param {object} params.event
     * @param {any} params.originalEvent
     */
    async run(context, { event, originalEvent }) {
      const { $page, $flow, $application, $constants, $variables, $functions } = context;

      if ($variables.FilteredData && $variables.FilteredData.length > 0) {
        const loadingDialogOpen = await Actions.callComponentMethod(context, {
          selector: '#loadingDialog',
          method: 'open',
        });

        const results = await ActionUtils.forEach($variables.FilteredData, async (item, index) => {
          await Actions.callRest(context, {
            endpoint: 'TimeRite_Ords_Service/putEqpSubmitTimeEntry',
            body: {
              "status": "APPROVED",
              "approved_flag": "Y",
              "batch_id": item.batch_id
            },
          });
        }, { mode: 'serial' });

        const loadingDialogClose = await Actions.callComponentMethod(context, {
          selector: '#loadingDialog',
          method: 'close',
        });

        await Actions.resetVariables(context, {
          variables: [
            '$variables.approverMainTableADP.data',
          ],
        });

        await Actions.callChain(context, {
          chain: 'SearchButtonActionChain_New',
        });

        await Actions.fireNotificationEvent(context, {
          summary: 'Records approved successfully',
          type: 'confirmation',
          displayMode: 'transient',
        });

      } else {
        await Actions.fireNotificationEvent(context, {
          summary: 'Please select at least one timesheet row to approve',
          type: 'error',
          displayMode: 'transient',
        });
      }
    }
  }

  return approveButtonActionChain;
});
