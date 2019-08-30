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
        'opflow/model/tray-planning',
        
        'text!opflow/view/tray-planning/tray-planning-template.html',

        'text!opflow/view/tray-planning/reduction-template.html',
        'text!opflow/view/tray-planning/usage-template.html',
        'text!opflow/view/tray-planning/main-consolidation-template.html',
        'text!opflow/view/tray-planning/add-on-template.html',
        'text!opflow/view/tray-planning/small-consolidation-template.html',
        'text!opflow/view/tray-planning/peel-pack-template.html',
        'text!opflow/view/tray-planning/new-plan-modal.html' ], 
    function($, hbr, downloadjs, moment, lodash, datepicker, select2,
        trayRationalization, trayPlanning,
        trayPlanningTemplate,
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

        var specialties;
        var trays;
        var instrumentCategories;
        var cardCategories;
        var instruments;
        
    var init = function(specialtyParam, trayParam, instrumentCategoryParam, cardCategoryParam, instrumentParam) {

        $('#tray-planning-pnl').on('change', '#select-tray-plan', function(e) {
            $('#tray-plan-specialty').val('');
            selectTrayPlan();
        });
        $('#tray-planning-pnl').on('change', '#tray-plan-specialty', selectTrayPlan);
        $('#tray-planning-pnl').on('click', '.btn-plan-save', saveTrayPlan);
        
        $('#tray-planning-pnl').on('click', '#btn-plan-filter-apply', applyPlanFilter);
        $('#tray-planning-pnl').on('click', '#btn-plan-filter-clear', clearPlanFilter);
        
        $('#tray-planning-pnl').on('click', '.chk-usage-all', toggleUsageCheckAll);
        $('#tray-planning-pnl').on('click', '.chk-usage', toggleUsageCheck);
        
        $('body').append(compiledNewPlanModal({}));

        specialties = specialtyParam;
        trays = trayParam;
        instrumentCategories = instrumentCategoryParam;
        cardCategories = cardCategoryParam;
        instruments = instrumentParam;
        
        $('#new-tray-plan-modal').on('click', '#new-tray-plan-btn', createTrayPlan);

        refreshPage(null);
    };

    var refreshPage = function(trayPlanId) {
        var specialtyId = $('#tray-plan-specialty').val();

        trayPlanning.getTrayPlanning(trayPlanId, specialtyId, function(data) {
            $('#please-wait-modal').modal('hide');

            var context = data;
            context.Specialties = specialties;
            context.SourceTrays = trays;
            context.InstrumentCategories = _.filter(instrumentCategories, {SpecialtyID: data.SpecialtyID});
            context.CardCategories = cardCategories;
            context.Instruments = instruments;
            
            $('#tray-planning-pnl').html(compiledTrayPlanning(context));

            $('#select-tray-plan').val(trayPlanId);

            if (data.SpecialtyID != null)
                $('#tray-plan-specialty').val(data.SpecialtyID);
            
            $('#reduction-pnl').html(compiledReduction(context));
            $('#usage-pnl').html(compiledUsage(context));
            $('#main-consolidation-pnl').html(compiledMainConsolidation(context));
            $('#add-on-pnl').html(compiledAddOn(context));
            $('#small-consolidation-pnl').html(compiledSmallConsolidation(context));
            $('#peel-pack-pnl').html(compiledPeelPack(context));
        });
    };

    var selectTrayPlan = function() {
        var trayPlanId = $('#select-tray-plan').val();
        if (trayPlanId == '')
            trayPlanId = null;
        else
            trayPlanId = parseInt(trayPlanId);
        
        $('#please-wait-modal').modal('show');
        refreshPage(trayPlanId);
    };

    var applyPlanFilter = function() {
        var trayPlanId = $('#select-tray-plan').val();
        var specialtyId = $('#tray-plan-specialty').val();
        var instrumentCategoryId = $('#filter-tray-plan-instrument-category').val();
        var trayId = $('#filter-tray-plan-tray').val();
        var instrumentId = $('#filter-tray-plan-instrument').val();
        var cardCategoryId = $('#filter-tray-plan-card').val();
        
        $('#please-wait-modal').modal('show');
        trayPlanning.filterTrayPlanning(trayPlanId, specialtyId, instrumentCategoryId, trayId, instrumentId, cardCategoryId, function(data) {
            $('#please-wait-modal').modal('hide');
            $('#usage-pnl').html(compiledUsage(data));
        });
    };

    var clearPlanFilter = function() {
        $('.plan-filter').val('');
    };

    var saveTrayPlan = function() {
        var trayPlanId = $('#select-tray-plan').val();
        if (trayPlanId == '') {
            $('#new-tray-plan-modal').modal('show');
            return;
        }

        updateTrayPlan(trayPlanId);
    };

    var createTrayPlan = function() {
        $('#new-tray-plan-modal').modal('hide');

        updateTrayPlan(null);
    };

    var toggleUsageCheckAll = function() {
        var $src = $(this);
        var srcChecked = $src.is(':checked');
        var srcType = $src.data('type');
        
        $.each($('.usage-row'), function(idx, dom) {
            var $row = $(dom);
            var $checks = $row.find('.chk-usage');

            if (srcChecked) {
                $checks.prop('checked', false);
                $checks.filter('[data-type="' + srcType + '"]').prop('checked', true);
            } else {
                $checks.filter('[data-type="' + srcType + '"]').prop('checked', false);
            }
        });

    };

    var toggleUsageCheck = function() {
        var $src = $(this);
        var srcChecked = $src.is(':checked');
        var srcType = $src.data('type');
        var $row = $src.closest('.usage-row');

        if (srcChecked) {
            // toggle all others in row to false
            $row.find('.chk-usage').not('[data-type="' + srcType + '"]').prop('checked', false);
        }
    };

    var updateTrayPlan = function(trayPlanId) {
        var planName = $('#txt-new-tray-plan').val();
        var specialtyId = $('#tray-plan-specialty').val();
        var instruments = new Array();
        $.each($('.usage-row'), function(idx, dom) {
            var $row = $(dom);

            var instrument = {
                InstrumentID: $row.data('instrument-id'),
                TrayID: $row.data('tray-id'),
                Main: $row.find('[data-type="main"]').is(':checked'),
                Add: $row.find('[data-type="add"]').is(':checked'),
                Single: $row.find('[data-type="single"]').is(':checked'),
                Peel: $row.find('[data-type="peel"]').is(':checked')
            };

            if (instrument.Main || instrument.Add || instrument.Single || instrument.Peel)
                instruments.push(instrument);
        });

        if (instruments.length == 0) {
            alert('No instruments selected for tray');
            return;
        }
        
        $('#please-wait-modal').modal('show');
        trayPlanning.updateTrayPlan(trayPlanId, planName, specialtyId, instruments, function(trayPlanId) {
            refreshPage(trayPlanId);
        });
    };

    // Public API

    return {
        init: init
    };
});