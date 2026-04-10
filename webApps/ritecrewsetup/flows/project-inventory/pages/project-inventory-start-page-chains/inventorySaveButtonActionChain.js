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

  class inventorySaveButtonActionChain extends ActionChain {

    /**
     * @param {Object} context
     * @param {Object} params
     * @param {object} params.event
     * @param {any} params.originalEvent
     */
    async run(context, { event, originalEvent }) {
      const { $page, $flow, $application, $constants, $variables, $functions } = context;

      const validateGroup = await $application.functions.validateGroup('inventoryValid');

      if (validateGroup==="valid") {
        // debugger;
        if ($variables.selectionrow.project_id) {
          const postinventory = await $functions.postinventory($variables.inventoryObj, $variables.selectionrow);

          const response = await Actions.callRest(context, {
            endpoint: 'fusion_cloud/post11_13_18_05InventoryStagedTransactions',
            body: postinventory,
          });

          if (response.ok) {
            await Actions.fireNotificationEvent(context, {
              summary: 'Inventory Transaction Created',
              type: 'confirmation',
              displayMode: 'transient',
            });

            await Actions.resetVariables(context, {
              variables: [
    '$variables.inventoryObj',
  ],
            });
          }else{
            await Actions.fireNotificationEvent(context, {
              summary: 'Failed to create Transaction',
              type: 'error',
              displayMode: 'transient',
            });
            
          }
        }else{
          await Actions.fireNotificationEvent(context, {
            summary: 'Please select record ',
            type: 'error',
            displayMode: 'transient',
          });
          
        }
      }else{
        await Actions.fireNotificationEvent(context, {
          summary: 'Please fill required fields',
          type: 'error',
          displayMode: 'transient',
        });
        
      }
    }
  }

  return inventorySaveButtonActionChain;
});
