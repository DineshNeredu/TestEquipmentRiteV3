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

  class intiateprocurementButtonActionChain extends ActionChain {

    /**
     * @param {Object} context
     * @param {Object} params
     * @param {object} params.event
     * @param {any} params.originalEvent
     */
    async run(context, { event, originalEvent }) {
      const { $page, $flow, $application, $constants, $variables, $functions } = context;

      const validateGroup = await $application.functions.validateGroup('povalid');

      if (validateGroup==="valid") {

        const loadingDialogOpen = await Actions.callComponentMethod(context, {
          selector: '#loadingDialog',
          method: 'open',
        });

        const posaveobj = await $functions.posaveobj($variables.poVariables);

        const response = await Actions.callRest(context, {
          endpoint: 'TimeRite_Ords_Service/putEquipmentMaster',
          uriParams: {
            'p_equipment_id': $variables.eqpnums[0].equipment_id,
          },
          body: posaveobj,
        });

        if (response.ok) {
          await Actions.fireNotificationEvent(context, {
            summary: 'Procurement process initiated successfully',
            type: 'confirmation',
            displayMode: 'transient',
          });

          const pOEditDialogClose = await Actions.callComponentMethod(context, {
            selector: '#POEditDialog',
            method: 'close',
          });
        }else{

          const pOEditDialogClose2 = await Actions.callComponentMethod(context, {
            selector: '#POEditDialog',
            method: 'close',
          });
          await Actions.fireNotificationEvent(context, {
            summary: 'Failed to initiate procurement process.',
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

  return intiateprocurementButtonActionChain;
});
