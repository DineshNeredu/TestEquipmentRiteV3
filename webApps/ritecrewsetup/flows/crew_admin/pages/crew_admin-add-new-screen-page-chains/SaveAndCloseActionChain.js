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

  class SaveAndCloseActionChain extends ActionChain {

    /**
     * @param {Object} context
     */
    async run(context) {
      const { $page, $flow, $application, $variables, $functions, $eq } = context;

      const loadingDialogOpen = await Actions.callComponentMethod(context, {
        selector: '#loadingDialog',
        method: 'open',
      });

      const response4 = await Actions.callRest(context, {
        endpoint: 'EQUIPMENT_RITE_OIC/getEQUIPMENT_RITEEQP_NONLABORRESOURCERATESOIC1_0GetNonLaborResourceRates',
      });

      const callFunctionResult = await $page.functions.createPayloadMasterTab($page.variables.MasterTabObj, $page.variables.AssetsTabObj, $page.variables.ManufacturerTabObj, $page.variables.LocationTabObj, $page.variables.LeasingTabObj, $page.variables.CostingTabObj, $page.variables.fileObj, $variables.selectednonlabourResourceorg, $variables.assetobj, $variables.dummyMainanenencaName, response4.body.items, $variables.selectedorgValueObj);
      if (callFunctionResult !== undefined || callFunctionResult !== "") {

        const response = await Actions.callRest(context, {
          endpoint: 'TimeRite_Ords_Service/postGetEquipmentMasterDetail',
          body: callFunctionResult,
          contentType: 'application/json',
        });
        if (response.ok) {

          const results3 = await Promise.all([
            async () => {

              if ($variables.selectednonlabourResource) {

                const results2 = await ActionUtils.forEach($variables.selectednonlabourResource, async (item, index) => {
                  callFunctionResult.p_expendituretypename = item.expendituretypename;
                  callFunctionResult.p_expendituretypeid = item.expendituretypeid;
                  callFunctionResult.p_non_labor_resource = item.name;
                  callFunctionResult.p_non_labor_resource_org = item.organization;
                  callFunctionResult.p_equipment_id = response.body.equipment_id;
                    //  callFunctionResult.p_update_type = "EQP_NONLABOR";
                  const response5 = await Actions.callRest(context, {
                    endpoint: 'TimeRite_Ords_Service/postEQPRite_MasterLines',
                    body: callFunctionResult,
                  });
                }, { mode: 'serial' });
              }
            },
            async () => {
              if ($variables.substituteADP.data) {


                if ($variables.substituteADP.data.length > 0) {


                  const results4 = await ActionUtils.forEach($variables.substituteADP.data, async (item, index) => {
                    let obj = {
                      "p_equipment_id": item.lkpid,
                      "p_equipment_number": item.equipment_number,
                      "p_equipment_name": item.equipment_name,
                      "p_serial_number": "",
                      "p_linked_to_parent": "",
                      "p_parent_equipment_id": response.body.equipment_id,
                      "p_parent_equipment_number": "",
                      "p_parent_equipment_name": "",
                      "p_priority": item.priority,
                      "p_unit_of_measure": item.uom,
                      "p_quantity": item.qunatity,
                      "p_created_by": $application.user.username || $application.variables.user,
                      "p_last_updated_by": $application.user.username || $application.variables.user

                    };

                    const response8 = await Actions.callRest(context, {
                      endpoint: 'TimeRite_Ords_Service/postEQPRite_SubstituteDetails',
                      body: obj,
                    });
                  }, { mode: 'serial' });
                }
              }
            },
            async () => {
              if ($variables.paringADP.data) {

                if ($variables.paringADP.data.length>0) {

                  const results5 = await ActionUtils.forEach($variables.paringADP.data, async (item, index) => {

                     let obj = {
                      "p_equipment_id": item.lkpid,
                      "p_equipment_number": item.equipment_number,
                      "p_equipment_name": item.equipment_name,
                      "p_serial_number": "",
                      "p_linked_to_parent": "",
                      "p_parent_equipment_id": response.body.equipment_id,
                      "p_parent_equipment_number": "",
                      "p_parent_equipment_name": "",
                      "p_priority": item.priority,
                      "p_unit_of_measure": "",
                      "p_quantity":"",
                      "p_created_by": $application.user.username || $application.variables.user,
                      "p_last_updated_by": $application.user.username || $application.variables.user

                    };

                    const response7 = await Actions.callRest(context, {
                      endpoint: 'TimeRite_Ords_Service/postEQPRite_SuggestionDetails',
                      body: obj,
                    });
                  }, { mode: 'serial' });
                }
              }
            },
            async () => {
              let payload={
                
  "dummy" : ""
};
              
              const response10 = await Actions.callRest(context, {
                endpoint: 'EQUIPMENT_RITE_OIC/postEQUIPMENT_RITEEQP_FA_COSTDETAILS1_0InsertDataintoDB',
              });

              //  callFunctionResult.p_equipment_id = response.body.equipment_id;

              // const response6 = await Actions.callRest(context, {
              //   endpoint: 'TimeRite_Ords_Service/postEQPRite_MasterLines',
              //   body: callFunctionResult,
              // });
            },
          ].map(sequence => sequence()));


          await Actions.fireNotificationEvent(context, {
            summary: 'Equipment saved successfully',
            type: 'confirmation',
            displayMode: 'transient',
          });

          if ($page.variables.AssetsTabObj.assetNumber) {

            const response2 = await Actions.callRest(context, {
              endpoint: 'projectNameList/MaintenanceForecasts',
              uriParams: {
                q: "AssetNumber='" + $variables.AssetsTabObj.assetNumber + "'",
              },
            });

            if (response2.body.items.length > 0) {
              const results = await ActionUtils.forEach(response2.body.items, async (item, index) => {

                const maintenancePaylodGenerator = await $functions.maintenancePaylodGenerator(response2.body.items[index], undefined, $variables.MasterTabObj.equipment_Name, $variables.MasterTabObj.equipment_Class, $variables.MasterTabObj.status, $application.user.email);

                const response3 = await Actions.callRest(context, {
                  endpoint: 'TimeRite_Ords_Service/EqpMasterWorkOrder',
                  body: maintenancePaylodGenerator,
                });
              }, { mode: 'serial' });

            }

          }

          const loadingDialogClose = await Actions.callComponentMethod(context, {
            selector: '#loadingDialog',
            method: 'close',
          });

          await Actions.navigateBack(context, {
          });


        }
        else {

          const loadingDialogClose2 = await Actions.callComponentMethod(context, {
            selector: '#loadingDialog',
            method: 'close',
          });

          await Actions.fireNotificationEvent(context, {
            summary: 'Error occurred while saving Equipment',
            type: 'error',
          });

        }
      }

      const loadingDialogClose3 = await Actions.callComponentMethod(context, {
        selector: '#loadingDialog',
        method: 'close',
      });

    }
  }

  return SaveAndCloseActionChain;
});
