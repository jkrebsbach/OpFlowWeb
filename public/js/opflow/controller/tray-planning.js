/**
 * /tray-rationalization.html page.
 */
define(['jquery', 
        'handlebars', 
        'downloadjs',
        'moment',
        'lodash',
        'datepicker',
        'select2',
        'opflow/model/tray-rationalization',
        
        'text!opflow/view/tray-planning/tray-planning-template.html',

        'text!opflow/view/tray-planning/reduction-template.html',
        'text!opflow/view/tray-planning/usage-template.html',
        'text!opflow/view/tray-planning/main-consolidation-template.html',
        'text!opflow/view/tray-planning/add-on-template.html',
        'text!opflow/view/tray-planning/small-consolidation-template.html',
        'text!opflow/view/tray-planning/peel-pack-template.html',
        'text!opflow/view/tray-planning/new-plan-modal.html' ], 
    function($, hbr, downloadjs, moment, lodash, datepicker, select2,
        trayRationalization, trayPlanningTemplate,
        reductionTemplate, usageTemplate, mainConsolidationTemplate, addOnTemplate, smallConsolidationTemplate, peelPackTemplate,
        newPlanModalTemplate) {

        var compiledTrayPlanning = hbr.compile(trayPlanningTemplate);
        var compiledReduction = hbr.compile(reductionTemplate);
        var compiledUsage = hbr.compile(usageTemplate);
        var compiledMainConsolidation = hbr.compile(mainConsolidationTemplate);
        var compiledAddOn = hbr.compile(addOnTemplate);
        var compiledSmallConsolidation = hbr.compile(smallConsolidationTemplate);
        var compiledPeelPack = hbr.compile(peelPackTemplate);
        var compiledNewPlanModal = hbr.compile(newPlanModalTemplate);

        
    var init = function(context) {

        $('#tray-planning-pnl').on('change', '#select-tray-plan', selectTrayPlan);
        $('#tray-planning-pnl').on('click', '#btn-plan-save', saveTrayPlan);

        $('body').append(compiledNewPlanModal({}));

        refreshPage(context);
    };

    var refreshPage = function(context) {
        $('#tray-planning-pnl').html(compiledTrayPlanning(context));

        $('#reduction-pnl').html(compiledReduction(context));
        $('#usage-pnl').html(compiledUsage(context));
        $('#main-consolidation-pnl').html(compiledMainConsolidation(context));
        $('#add-on-pnl').html(compiledAddOn(context));
        $('#small-consolidation-pnl').html(compiledSmallConsolidation(context));
        $('#peel-pack-pnl').html(compiledPeelPack(context));
    };

    var selectTrayPlan = function() {

    };

    var saveTrayPlan = function() {
        var trayPlanId = $('#select-tray-plan').val();
        if (trayPlanId == '') {
            $('#new-tray-plan-modal').modal('show');
            return;
        }

        updateTrayPlan(trayPlanId);
    };

    var updateTrayPlan = function(trayPlanId) {

    };

    // Public API

    return {
        init: init
    };
});