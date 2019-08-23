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
        'text!opflow/view/tray-planning/peel-pack-template.html' ], 
    function($, hbr, downloadjs, moment, lodash, datepicker, select2,
        trayRationalization, trayPlanningTemplate,
        reductionTemplate, usageTemplate, mainConsolidationTemplate, addOnTemplate, smallConsolidationTemplate, peelPackTemplate) {

        var compiledTrayPlanning = hbr.compile(trayPlanningTemplate);
        var compiledReduction = hbr.compile(reductionTemplate);
        var compiledUsage = hbr.compile(usageTemplate);
        var compiledMainConsolidation = hbr.compile(mainConsolidationTemplate);
        var compiledAddOn = hbr.compile(addOnTemplate);
        var compiledSmallConsolidation = hbr.compile(smallConsolidationTemplate);
        var compiledPeelPack = hbr.compile(peelPackTemplate);

        var proposals = null;
        var specialties = null;
        var categories = null;
        var eponyms = null;
        var types = null;
        var trays = null;
        var collections = null;
        var surgeons = null;
        var questions = null;
        var vendor = false;

        var proposedTray = null;
        var summaryData = null;
    
    var init = function(context) {

        //$('#config').on('change', '.configure-tray-filter', toggleTrayFilter);

        $('#reduction-pnl').html(compiledReduction(context));
        $('#usage-pnl').html(compiledUsage(context));
        $('#main-consolidation-pnl').html(compiledMainConsolidation(context));
        $('#add-on-pnl').html(compiledAddOn(context));
        $('#small-consolidation-pnl').html(compiledSmallConsolidation(context));
        $('#peel-pack-pnl').html(compiledPeelPack(context));
        
        refreshPage();
    };

    var refreshPage = function() {

    };

    // Public API

    return {
        init: init
    };
});