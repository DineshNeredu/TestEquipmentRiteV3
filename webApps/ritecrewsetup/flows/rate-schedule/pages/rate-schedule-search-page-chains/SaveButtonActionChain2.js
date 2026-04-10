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

  class SaveButtonActionChain2 extends ActionChain {

    /**
     * @param {Object} context
     * @param {Object} params
     * @param {object} params.event
     * @param {any} params.originalEvent
     */
    async run(context, { event, originalEvent }) {
      const { $page, $flow, $application, $constants, $variables, $functions } = context;
      let responsevar;
      if ($variables.rateDeatilsAdp.data.length > 0) {

        const loadingDialogOpen = await Actions.callComponentMethod(context, {
          selector: '#loadingDialog',
          method: 'open',
        });

       const result = await $functions.getUnmatchedFromArr2($variables.billrateSchedulesDetailsAdp.data, $variables.rateDeatilsAdp.data);
        if (result) {
          const results = await ActionUtils.forEach(result, async (item, index) => {
            const saveRateScheduleDetails = await $functions.saveRateScheduleDetails(item, $variables.headerObj.eqp_rate_row_id, $variables.valueObj);

            const response = await Actions.callRest(context, {
              endpoint: 'TimeRite_Ords_Service/postInsertRateDetails',
              body: saveRateScheduleDetails,
            });

            responsevar = response;
          }, { mode: 'serial' });

          if (responsevar.ok) {
            await Actions.fireNotificationEvent(context, {
              summary: 'Bill rate schedule details were saved successfully',
              type: 'confirmation',
              displayMode: 'transient',
            });

            const response2 = await Actions.callRest(context, {
              endpoint: 'TimeRite_Ords_Service/getRateScheduleDetailsbyName',
              uriParams: {
                'p_eqp_rate_row_id': $variables.headerObj.eqp_rate_row_id,
              },
            });

            $variables.billrateSchedulesDetailsAdp.data = response2.body.items;

            await Actions.fireDataProviderEvent(context, {
              target: $variables.billrateSchedulesDetailsAdp,
              refresh: null,
            });

            const ratedetailsClose = await Actions.callComponentMethod(context, {
              selector: '#ratedetails',
              method: 'close',
            });

            const loadingDialogClose = await Actions.callComponentMethod(context, {
              selector: '#loadingDialog',
              method: 'close',
            });

          } else {
            const loadingDialogClose2 = await Actions.callComponentMethod(context, {
              selector: '#loadingDialog',
              method: 'close',
            });

            await Actions.fireNotificationEvent(context, {
              summary: 'Failed to save the bill rate schedule details.',
              type: 'error',
              displayMode: 'transient',
            });

          }
          
        } else {
          const loadingDialogClose3 = await Actions.callComponentMethod(context, {
            selector: '#loadingDialog',
            method: 'close',
          });

          await Actions.fireNotificationEvent(context, {
            summary: 'Entered records are already present in the rate schedule details.',
            displayMode: 'transient',
            type: 'error',
          });
        }
       
      } else {
        await Actions.fireNotificationEvent(context, {
          summary: 'No Data To Save',
          type: 'error',
          displayMode: 'transient',
        });

      }
    }
  }

  return SaveButtonActionChain2;
});
