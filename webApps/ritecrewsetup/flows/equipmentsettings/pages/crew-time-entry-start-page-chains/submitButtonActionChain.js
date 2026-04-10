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

  class submitButtonActionChain extends ActionChain {

    /**
     * @param {Object} context
     * @param {Object} params
     * @param {object} params.event
     * @param {any} params.originalEvent
     */
    async run(context, { event, originalEvent }) {
      const { $page, $flow, $application, $constants, $variables, $functions } = context;

      const payloadfields2 = await $functions.getpayloadfields($variables.templatenames);

      const response2 = await Actions.callRest(context, {
        endpoint: 'TimeRite_Ords_Service/postEQPRite_TemplateHeaderDetails',
        body: payloadfields2,
      });

      if (response2.ok) {


        let responsevariable=true;

              $variables.templateid = response2.body.p_template_id;

        const results = await ActionUtils.forEach($variables.templateAdp.data, async (item, index) => {

        //  debugger;
          item.p_utilization = $functions.getUtilization(item.p_total_capacity_perday);
          item.p_template_id=$variables.templateid;
          // item.p_equipment_number="";
          item.p_notes="";
          item.p_last_updated_by=$application.variables.user ||$application.user.username;
          item.p_eqp_serial_number="";
          item.p_created_by=$application.variables.user || $application.user.username;


            const response = await Actions.callRest(context, {
              endpoint: 'TimeRite_Ords_Service/postEQPRite_TemplateLinesDetails',
              body: item,
            });
          if (!response.ok) {
            responsevariable = false;
          }
          
        }, { mode: 'serial' });

        if (responsevariable) {
          await Actions.fireNotificationEvent(context, {
            displayMode: 'transient',
            type: 'confirmation',
            summary: 'Successfully created equipment',
          });

          const ojDialog9731887931Close = await Actions.callComponentMethod(context, {
            selector: '#oj-dialog-973188793-1',
            method: 'close',
          });
                await Actions.resetVariables(context, {
        variables: [
    '$variables.templatenames',
  ],
      });
        }else{
          await Actions.fireNotificationEvent(context, {
            summary: 'Failed To Create Equipment',
            displayMode: 'transient',
            type: 'error',
          });
          
        }
      }else{
        await Actions.fireNotificationEvent(context, {
          summary: 'Failed To Create Template Header',
          type: 'error',
          displayMode: 'transient',
        });
        
      }
    }
  }

  return submitButtonActionChain;
});
