/**
 * /tray-rationalization.html page - planning tab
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
        'text!opflow/view/tray-planning/plan-summary-template.html',

        'text!opflow/view/tray-planning/reduction-template.html',
        'text!opflow/view/tray-planning/usage-template.html',
        'text!opflow/view/tray-planning/usage-detail-template.html',
        'text!opflow/view/tray-planning/excess-tray-template.html',
        'text!opflow/view/tray-planning/new-plan-modal.html' ], 
    function($, hbr, downloadjs, moment, lodash, datepicker, select2,
        trayRationalization, trayPlanning,
        trayPlanningTemplate, planSummaryTemplate,
        reductionTemplate, usageTemplate, usageDetailTemplate, excessTrayTemplate,
        newPlanModalTemplate) {

        var compiledTrayPlanning = hbr.compile(trayPlanningTemplate);
        var compiledPlanSummary = hbr.compile(planSummaryTemplate);
        var compiledReduction = hbr.compile(reductionTemplate);
        var compiledUsage = hbr.compile(usageTemplate);
        var compiledUsageDetail = hbr.compile(usageDetailTemplate);
        var compiledExcessTrayTemplate = hbr.compile(excessTrayTemplate);
        var compiledNewPlanModal = hbr.compile(newPlanModalTemplate);

        var specialties;
        var cardCategories;
        var procProfiles;
        var cptCodes;
        var trays;
        var instrumentCategories;
        var instrumentTypes;
        var instruments;
        var _initialized = false;
        
        var init = function (specialtyParam, cardCategoryParam, procProfileParam, cptCodeParam, trayParam, instrumentCategoryParam, instrumentTypeParam, instrumentParam) {
            if (_initialized) // prevent firing twice
                return;

            $('#tray-planning-pnl').on('change', '#select-tray-plan', selectTrayPlan);
            $('#tray-planning-pnl').on('click', '.btn-plan-save', saveTrayPlan);
        
            $('#tray-planning-pnl').on('click', '#btn-plan-filter-apply', applyPlanFilter);
            $('#tray-planning-pnl').on('click', '#btn-plan-filter-clear', clearPlanFilter);
        
            $('#tray-planning-pnl').on('click', '.chk-usage-all', toggleUsageCheckAll);
            $('#tray-planning-pnl').on('click', '.chk-usage', toggleUsageCheck);

            $('#tray-planning-pnl').on('click', '.type-row .toggle', toggleType);
            $('#tray-planning-pnl').on('click', '.category-row .toggle', toggleCategory);
            $('#tray-planning-pnl').on('click', '.instrument-row .toggle', toggleInstrument);

            $('body').append(compiledNewPlanModal({}));

            specialties = specialtyParam;
            cardCategories = cardCategoryParam;
            procProfiles = procProfileParam;
            cptCodes = cptCodeParam;
            trays = trayParam;
            instrumentCategories = instrumentCategoryParam;
            instrumentTypes = instrumentTypeParam;
            instruments = instrumentParam;
        
            $('#new-tray-plan-modal').on('click', '#new-tray-plan-btn', createTrayPlan);

            refreshPage(null);
            _initialized = true;
    };

    var refreshPage = function(trayPlanId) {
        var specialtyId = $('#tray-plan-specialty').val();

        trayPlanning.getTrayPlanning(trayPlanId, specialtyId, function(data) {
            $('#please-wait-modal').modal('hide');

            var context = data;
            context.Specialties = specialties;
            context.CardCategories = cardCategories;
            context.ProcedureProfiles = procedureProfiles;
            context.CptCodes = cptCodes;
            context.Instruments = instruments;
            context.SourceTrays = trays;
            context.InstrumentCategories = instrumentCategories;
            context.InstrumentTypes = instrumentTypes;
            
            // old logic was filtering categories by specialty
            context.InstrumentCategories = distinctInstrumentCategories(instrumentCategories);
            

            $('#tray-planning-pnl').html(compiledTrayPlanning(context));

            $('#select-tray-plan').val(trayPlanId);

            if (data.SpecialtyID != null)
                $('#tray-plan-specialty').val(data.SpecialtyID);
            
            $('#summary-pnl').html(compiledPlanSummary(context));
            $('#reduction-pnl').html(compiledReduction(context));
            $('#usage-pnl').html(compiledUsage(context));

            $('#main-consolidation-pnl').html(compiledUsageDetail({Instruments: context.Main, TargetTrays: context.TargetTrays, TargetTrayNames: context.TargetTrayNames}));
            $('#add-on-pnl').html(compiledUsageDetail({ Instruments: context.AddOn, TargetTrays: context.TargetTrays, TargetTrayNames: context.TargetTrayNames}));
            $('#small-consolidation-pnl').html(compiledUsageDetail({ Instruments: context.Single, TargetTrays: context.TargetTrays, TargetTrayNames: context.TargetTrayNames}));
            $('#peel-pack-pnl').html(compiledUsageDetail({ Instruments: context.Peel, TargetTrays: context.TargetTrays, TargetTrayNames: context.TargetTrayNames}));

            $('#excess-tray-pnl').html(compiledExcessTrayTemplate(context));

            // set default original val for selects
            $.each($('#tray-planning-pnl .initialize'), function(idx, dom) {
                var $select = $(dom);
                var initVal = $select.data('orig-val');
                if (initVal != '') {
                    $select.val(initVal.replace('  ', ' '));
                }
            });

            $('#tray-planning-pnl .select2').select2({
                width: '500px'
            });
            $('#tray-planning-pnl .select2-tag').select2({
                width: '250px',
                tags: true
            });

            if (data.ExcessTrays != null)
                initExcessTrays(data.ExcessTrays);
        });
    };

    var distinctInstrumentCategories = function (categories) {
        var result = new Array();
        $.each(instrumentCategories, function (idx, cat) {
            var category = _.find(result, { CategoryID: cat.CategoryID });
            if (category == null)
                result.push(cat);
        });

        return result;
    };

    var initExcessTrays = function (excessTrays) {
        var strArray = new Array();
        $.each(excessTrays, function (idx, tray) {
            strArray.push(tray.TrayItemID.toString());
        });

        $('#excess-tray-select').val(strArray).trigger('change');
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
        var cardCategoryId = $('#filter-tray-plan-card').val();
        var procProfileId = $('#filter-tray-plan-opp').val();
        var cptId = $('#filter-tray-plan-cpt').val();
        var trayId = $('#filter-tray-plan-tray').val();
        var instrumentCategoryId = $('#filter-tray-plan-instrument-category').val();
        var instrumentTypeId = $('#filter-tray-plan-instrument-type').val();
        var instrumentId = $('#filter-tray-plan-instrument').val();
        
        $('#please-wait-modal').modal('show');
        trayPlanning.filterTrayPlanning(trayPlanId, specialtyId, cardCategoryId, procProfileId, cptId, 
            trayId, instrumentCategoryId, instrumentTypeId, instrumentId, function (data) {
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

        var toggleType = function (event) {
            var $dom = $(event.target);
            var $tr = $dom.closest('tr');

            var typeId = $tr.data('id');
            var expanded = $dom.data('e') == 1;
            var $children = $('#usage-pnl').find('.category-row').filter(function () {
                return $(this).data("type") == typeId;
            });

            $dom.data('e', expanded ? '0' : '1');
            $dom.toggleClass('fa-arrow-right').toggleClass('fa-arrow-down');

            if (expanded) {
                $children.slideUp();
            }
            else {
                $children.slideDown();
            }
        }

        var toggleCategory = function (event) {
            var $dom = $(event.target);
            var $tr = $dom.closest('tr');

            var categoryId = $tr.data('id');
            var typeId = $tr.data('type');
            var expanded = $dom.data('e') == 1;
            var $children = $('#usage-pnl').find('.instrument-row').filter(function () {
                return $(this).data("category") == categoryId &&
                    $(this).data("type") == typeId;
            });

            $dom.data('e', expanded ? '0' : '1');
            $dom.toggleClass('fa-arrow-right').toggleClass('fa-arrow-down');

            if (expanded)
                $children.slideUp();
            else
                $children.slideDown();
        }

        var toggleInstrument = function (event) {
            var $dom = $(event.target);
            var $tr = $dom.closest('tr');

            var instrumentId = $tr.data('id');
            var categoryId = $tr.data('category');
            var typeId = $tr.data('type');
            var expanded = $dom.data('e') == 1;
            var $children = $('#usage-pnl').find('.usage-row').filter(function () {
                return $(this).data("category") == categoryId &&
                    $(this).data("type") == typeId &&
                    $(this).data("instrument-id") == instrumentId;
            });

            $dom.data('e', expanded ? '0' : '1');
            $dom.toggleClass('fa-arrow-right').toggleClass('fa-arrow-down');

            if (expanded)
                $children.slideUp();
            else
                $children.slideDown();
        }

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

            instruments.push(instrument);
        });
        
        var details = new Array();
        $.each($('.detail-pnl'), function(idx, dom) {
            var $pnl = $(dom);
            var type = $pnl.data('type');

            var detailRow = {
                Type: type,
                Instruments: new Array()
            };

            $.each($pnl.find('.usage-detail-row'), function(itemIdx, itemDom) {
                var $row = $(itemDom);

                var instrument = {
                    InstrumentID: $row.data('instrument-id'),
                    TrayID: $row.data('tray-id'),
                    TargetTray: $row.find('.plan-target-tray').val(),
                    Quantity: $row.find('.quantity').val()
                };
                
                detailRow.Instruments.push(instrument);
            });

            details.push(detailRow);
        });

        var excessTrays = $('#excess-tray-select').val();

        $('#please-wait-modal').modal('show');
        trayPlanning.updateTrayPlan(trayPlanId, planName, specialtyId, instruments, details, excessTrays, function(trayPlanId) {
            refreshPage(trayPlanId);
        });
    };

    // Public API

    return {
        init: init
    };
});