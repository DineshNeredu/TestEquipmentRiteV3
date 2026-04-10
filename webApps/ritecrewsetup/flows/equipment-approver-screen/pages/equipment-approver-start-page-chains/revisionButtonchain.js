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

  class revisionButtonchain extends ActionChain {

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

      const loadingDialogOpen = await Actions.callComponentMethod(context, {
        selector: '#loadingDialog',
        method: 'open',
      });

      const response = await Actions.callRest(context, {
        endpoint: 'fusion_cloud/getFscmRestApiResources11_13_18_05ProjectCosts2',
        uriParams: {
          'q=UserExpenditureBatch': current.row.expenditure_batch,
        },
      });

      if (response.body.items.length>=1) {

        const response2 = await Actions.callRest(context, {
          endpoint: 'fusion_cloud/postFscmRestApiResources11_13_18_05ProjectCostsTranscationNumberActionAdjustProjectCosts',
          uriParams: {
            transcationNumber: response.body.items[0].TransactionNumber,
          },
          body: {
            AdjustmentType: 'REVERSE',
            Justification: 'Reverse due to incorrect entry',
          },
        });

        if (response2.ok) {
          const revisionpayload = await $functions.revisionpayload($variables.rowData, current.row);

          const response3 = await Actions.callRest(context, {
            endpoint: 'fusion_cloud/postFscmRestApiResources11_13_18_05UnprocessedProjectCosts',
            body: revisionpayload,
          });

          if (response3.ok) {
            await Actions.fireNotificationEvent(context, {
              type: 'confirmation',
              displayMode: 'transient',
              summary: 'Done',
            });
          }else{
            await Actions.fireNotificationEvent(context, {
              summary: 'Fail',
              type: 'error',
              displayMode: 'transient',
            });
            
          }

        }else{
          await Actions.fireNotificationEvent(context, {
            summary: 'Failed To Adjust Project Cost',
            type: 'error',
            displayMode: 'transient',
            message: response2.body,
          });
          
        }
      }else{
        await Actions.fireNotificationEvent(context, {
          summary: 'Failed To Fetch Project Cost Details',
          type: 'error',
          displayMode: 'transient',
        });
        
      }

      const loadingDialogClose = await Actions.callComponentMethod(context, {
        selector: '#loadingDialog',
        method: 'close',
      });
    }
  }

  return revisionButtonchain;
});
