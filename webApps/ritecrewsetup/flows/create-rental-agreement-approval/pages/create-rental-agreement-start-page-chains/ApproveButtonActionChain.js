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

  class ApproveButtonActionChain extends ActionChain {

    /**
     * @param {Object} context
     * @param {Object} params
     * @param {object} params.event
     * @param {any} params.originalEvent
     */
    async run(context, { event, originalEvent }) {
      const { $page, $flow, $application, $constants, $variables } = context;
      
       let isSuccess = true;
      if ($variables.approveData.length !== 0) {       
        const results = await ActionUtils.forEach($variables.approveData, async (item, index) => {

          const response = await Actions.callRest(context, {
            endpoint: 'TimeRite_Ords_Service/putEQPRite_AgreementHeaders',
            uriParams: {
              'p_agreement_id': item.agreement_id,
            },
          });
          if(!response.ok){
            isSuccess = false;
          }


          


        }, { mode: 'serial' });
      }
      if(isSuccess){
        await Actions.fireNotificationEvent(context, {
          summary: 'Agreement Approved Successfully',
          type: 'confirmation',
          displayMode: 'transient',
        });

        await Actions.callChain(context, {
          chain: 'SearchButtonActionChain',
        });

        


      }
      else{
        await Actions.fireNotificationEvent(context, {
          summary: 'Agreement Approval Failed',
          type: 'error',
          displayMode: 'transient',
        });


      }


    }
  }

  return ApproveButtonActionChain;
});
