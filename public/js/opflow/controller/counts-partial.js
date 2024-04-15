/**
 * Controller for the counts partial that is common to both the Dashboard and counts pages.
 */
define([
    'jquery',
    'handlebars',
    'slider',
    'opflow/controller/tray-rationalization-partial',
    'opflow/controller/communicator-partial',
    'opflow/model/item',
    'opflow/model/cards',
    'opflow/model/flows',
    'opflow/model/item-rationalization',
    'opflow/model/surgery',
    'opflow/model/tray-rationalization',
    'text!opflow/view/counts/new-item-modal-template.html',
    'text!opflow/view/counts/edit-counts-modals.html',
    'text!opflow/view/counts/tray-questions-template.html',
    'text!opflow/view/counts/use-counts.html',
    'text!opflow/view/counts/suture-counts.html',
    'text!opflow/view/counts/tray-audit-overview.html',
    'text!opflow/view/counts/flow-step-template.html',
    'text!opflow/view/tray-rationalization/tray-configuration-item-list.html',
    'text!opflow/view/counts/consolidation-template.html',
    'text!opflow/view/counts/usage-slider-template.html',
    'text!opflow/view/counts/case-counts-assign-profile.html',
    'text!opflow/view/counts/surgery-metric-template.html',
    'text!opflow/view/counts/supplemental-procedure-template.html',
    'text!opflow/view/tray-rationalization/tray-audit-search-modal.html'
], function ($, hbr, slider,
        trayRationalizationPartial, communicatorPartial,
        item, cards, flows, itemRationalization, surgery, trayRationalization,
    newItemModalTemplate,
    countsModals,
    trayQuestionsTemplate,
    cardItemUseCountTemplate,
    sutureUseCountTemplate,
    trayAuditTemplate,
    flowStepTemplate,
    trayRationalizationTemplate,
    consolidationTemplate,
    usageSliderTemplate,
    traySchedulingAssignProfile,
    surgeryMetricTemplate,
    supplementalProcedureTemplate,
    auditSearchModal) {

        var surgeryId = window.currentSurgeryId();

        var trays = null;
        var trayGroups = null;
        var flowSteps = null;

        var tabOpen = false;
        var activeCountTab = null;
        var slidersObjects = {};
        var deletedSutures = [];

        var itemCountsTemplate = hbr.compile(cardItemUseCountTemplate);
        var compiledSutureCountsTemplate = hbr.compile(sutureUseCountTemplate);
        var compiledTrayQuestionsTemplate = hbr.compile(trayQuestionsTemplate);
        var compiledTrayAuditTemplate = hbr.compile(trayAuditTemplate);
        var compiledFlowStepTemplate = hbr.compile(flowStepTemplate);
        var compiledTrayRationalizationTemplate = hbr.compile(trayRationalizationTemplate);
        var compiledNewItemModalTemplate = hbr.compile(newItemModalTemplate);
        var compiledConsolidationTemplate = hbr.compile(consolidationTemplate);
        var compiledUsageSlider = hbr.compile(usageSliderTemplate);
        var compiledTraySchedulingAssignProfile = hbr.compile(traySchedulingAssignProfile);
        var compiledAuditSearch = hbr.compile(auditSearchModal);
    var compiledSurgeryMetricTemplate = hbr.compile(surgeryMetricTemplate);
    var compiledSupplementalProcedureTemplate = hbr.compile(supplementalProcedureTemplate);

    var reloadCountsModal = null;
    var surgeons = null;

    var init = function (_reloadCountsModal) {
        tabOpen = true;

        reloadCountsModal = _reloadCountsModal;

        communicatorPartial.init(surgeryId, null, null);
        communicatorPartial.setupSurgeryChangedMethod(surgeryChanged);

        $('body').append(countsModals);
        
        $('#counts-pnl').on('click', '.update-use-count-btn', function (e) {
            $('#please-wait-modal').modal('show');

            surgery.getMetrics(surgeryId, function (data) {
                $('#please-wait-modal').modal('hide');

                $('#surgery-type-modal').modal('show');

                $('#surgery-metric-pnl').html(compiledSurgeryMetricTemplate(data));
                $('#surgery-metric-pnl .surgery-metrics .select2').select2({ width: '300px' });

                $.each($('.surgery-metric-category select.initializable'), function (idx, dom) {
                    var $select = $(dom);
                    if (!$select.hasClass('select2')) {
                        $select.val($select.data('original-value'));
                    }

                    var answerId = $select.val();
                    var $question = $select.closest('.surgery-metric');
                    updateAnswerQuestions($question, answerId);
                });
            });
        });

        $('#surgery-metric-pnl').on('change', '.question-answer', function (e) {
            var answerId = $(this).val();
            var $question = $(this).closest('.surgery-metric');
            updateAnswerQuestions($question, answerId);
        });;

        $('#surgery-type-modal').on('click', '.update-use-count-btn', function (e) {
            updateSurgeryItemUseCounts();
        });

        $('#new-item-modal').on('click', '.add-new-item-btn', function (e) {
            addNewItemSurgeryUse($(this));
        });

        $('#new-item-modal').on('click', '.extra-search-item-btn', function (e) {
            e.preventDefault();
            extraNewItemSurgeryUse($(this));
        });

        $('#new-item-modal').on('click', '.delete-search-item-btn', function (e) {
            e.preventDefault();
            deleteNewItemSurgeryUse($(this));
        });

        $('#new-item-modal').on('click', '.create-new-item-btn', function (e) {
            createNewItemSurgeryUse($(this));
        });

        $('#new-item-modal').on('click', '.extra-create-item-btn', function (e) {
            e.preventDefault();
            extraCreateNewItemSurgeryUse($(this));
        });

        $('#new-item-modal').on('click', '.delete-create-item-btn', function (e) {
            e.preventDefault();
            deleteCreateNewItemSurgeryUse($(this));
        });

        $('#new-item-modal').on('click', '.new-vendor-item-btn', function (e) {
            showNewVendorItem($(this));
        });

        $('#new-tray-modal').on('click', '.add-new-tray-button', function (e) {
            addNewTraySurgeryUse($(this));
        });

        $('#new-tray-modal').on('change', 'select.new-tray-category', function (e) {
            updateNewTrayOptions();
        });

        $('#content-app-heading').on('click', '#next-flow-step-link', nextFlowStep);
        $('#content-app-heading').on('click', '#delay-toggle-button', toggleDelay);

        $('#delay-resume-modal').on('click', '.resume-surgery-delay-button', resumeDelay);
        $('#delay-resume-modal').on('click', '.delay-append-button', showCustomDelayModal);
        $('#delay-resume-modal').on('click', '.delay-hide-button', hideCustomDelayModal);
        $('#content-flow-steps').on('click', '.flow-step', showFlowStepEdit);
        $('#step-edit-modal').on('click', '#step-edit-btn', updateFlowStepEnd);

        $('#case-profile-modal').on('click', '#save-schedule-btn', assignCaseProfile);

        $('#card-btn').on('click', surgeryCardEdit);
        $('#tray-schedule-btn').on('click', trayAuditSelect);
        $('#surgeon-card-modal').on('click', '#save-card-btn', saveSurgeryCard);
        $('#supplemental-procedure').on('click', '.supplemental-proc-btn', showSupplementalCardModal);;
        $('#supplemental-procedure').on('click', '.remove-supp-proc-btn', removeSupplementalCard);

        $('#supplemental-card-modal').on('change', '#supplemental-specialty', updateSupplementalSpecialty);
        $('#supplemental-card-modal').on('change', '#supplemental-surgeon', updateSupplementalSurgeon);
        $('#supplemental-card-modal').on('click', '#save-supplemental-card-btn', addSupplementalCard);

        $('#consolidation').on('click', '.edit-btn', function (e) {
            e.preventDefault();
            var $tray = $(this).closest('tr');
            $tray.find('.role-view').hide();
            $tray.find('.role-edit').show();
        });

        $('#consolidation').on('click', '.save-btn', function (e) {
            e.preventDefault();
            var $tray = $(this).closest('tr');

            saveTrayFeedback($tray);
        });

        $('#case-profile').on('click', '#save-tray-questions-btn', saveProfileQuestions);

        var $selectCounts = $('#select-counts-pnl');

        $selectCounts.on('click', '.new-item-btn', function (e) {
            showNewItemSurgeryUseModel($(this));
        });

        $selectCounts.on('click', '.export-item-btn', function (e) {
            exportItemCsv($(this));
        });

        $selectCounts.on('click', '.remove-tray-btn', removeSurgeryTray);
        $selectCounts.on('click', '.add-suture-btn', addSurgerySuture);
        $selectCounts.on('click', '.delete-suture-btn', deleteSurgerySuture);
        $selectCounts.on('click', '.save-configuration-btn', saveTrayProposal);
        $selectCounts.on('click', '.export-configuration-btn', exportTrayProposal);
        $selectCounts.on('click', '.audit-complete-btn', completeTrayAudit);
        $selectCounts.on('click', '#select-profile-btn', scheduleCaseProfile);
        $selectCounts.on('click', '.remove-item-btn', removeItemCountNeeded);
        $selectCounts.on('click', '#manage-tray-btn', trayRationalizationPartial.manageProposals);
        $selectCounts.on('click', '#instrument-tray-btn', trayRationalizationPartial.customInstrument);
        $selectCounts.on('click', '.item-delete', trayRationalizationPartial.deleteProposedTrayInstrument);

        $selectCounts.on('click', '.new-tray-button', showNewItemSurgeryTrayModel);
        $selectCounts.on('click', '.new-instrument-button', showNewItemSurgeryInstrumentModel);
        $selectCounts.on('click', '.new-tray-group-button', showNewItemSurgeryTrayModel);

        $('#tray-instrument-search-modal').on('change', '.new-tray-instrument', loadInstrumentTrayList);
        $('#tray-instrument-search-modal').on('click', '.add-new-tray-btn', addNewTrayInstrumentSearch);

        $selectCounts.on('click', '.select-all', function (e) {
            toggleSelectAll($(this));
        });

        $selectCounts.on('click', '.apply-filter-btn', function (e) {
            applyItemFilter($(this));
        });

        $selectCounts.on('change', '.instrument-order', function (e) {
            sortItemTable($(this));
        });

        $selectCounts.on('click', '.clear-filter-btn', function (e) {
            clearItemFilter($(this));
        });

        $selectCounts.on('slideStop', '.slider', function (e) {
            calculateTotals();
        });

        $selectCounts.on('input', 'input.custom-item-added, input.qty-setup-added, input.qty-usage', function (e) {
            calculateTotals();
        });

        $selectCounts.on('change', 'select', function (e) {
            calculateTotals();
        });

        $selectCounts.on('click', 'input.item-count-pass', function (e) {
            calculateTotals();
        });

        $selectCounts.on('click', '.tray-opened-flag', function (e) {
            toggleTrayOpen($(this));
        });

        trayRationalization.getTrayRationalization(function (data) {
            $('#tray-audit-modal').html(compiledAuditSearch(data));
            
            trayRationalizationPartial.init(data.Specialties, data.Trays, data.Surgeons, data.Questions, reloadCounts);

            var $suppSpecialties = $('#supplemental-specialty');
            $suppSpecialties.empty();
            $.each(data.Specialties, function (idx, specialty) {
                $suppSpecialties.append($('<option></option>').val(specialty.SpecialtyID)
                    .html(specialty.SpecialtyName));
            });

            surgeons = data.Surgeons;
            loadSuppSurgeons($suppSpecialties.val());

            surgery.getTrayAudits(surgeryId,
                function (data) {

                    // TODO - what was this all about?  can we get rid of it?
                    //$('#case-profile').html(compiledTrayQuestionsTemplate(data));
                    //$('#case-profile .select2').select2({ width: '300px' });
                    
                    $('#count-audit').html(compiledTrayAuditTemplate(data));
                    $('#count-audit .select2').select2({ width: '300px' });

                    if (data.CaseProfile != null && data.CaseProfile.Questions != null) {
                        $.each(data.CaseProfile.Questions, function (idx, question) {
                            var $question = $('#case-profile').find('select[data-question="' + question.QuestionID + '"]');
                            $question.select2('val', question.PerioperativeAnswers);
                        });
                    }

                    trayGroups = data.TrayGroups;

                    var $trays = $('.tray-audit-summary');
                    $.each($trays,
                        function (idx, dom) {
                            data.Instruments = data.Audits[idx].Instruments;
                            data.ProposedTray = data.Audits[idx];
                            $(dom).find('.item-overview').html(compiledTrayRationalizationTemplate(data));
                        });

                    $.each($('select.initializable'),
                        function (index, select) {
                            var $select = $(select);
                            $select.val($select.data('original-value'));
                        });

                    setupAudit();
                });
        });

        setupItemCountTabs();
    };

        var reloadCounts = function () {
            $('.tray-data').remove();
            setupItemCountTabs();

            if (reloadCountsModal != null)
                reloadCountsModal();
        };

    var initSliders = function () {
        calculateTotals();

        // make sure we've opened the tab window
        if (!tabOpen)
            return;

        var $activeTab = getActiveTab();

        if ($activeTab.length > 0 && slidersObjects[$activeTab.attr('id')] == null) {
            // Dynamic visibility on supply tab causing headaches
            if ($activeTab.data('type') == 'SUPPLY')
                $activeTab.find('.qty-setup').slider({});
            else
                $activeTab.find('.slider').slider({});

            slidersObjects[$activeTab.attr('id')] = true;
        }
        };
        var calculateTotals = function () {
            var $activeTab = getActiveTab();
            var itemRows = $activeTab.find('tr.usage-count');
            var itemType = $activeTab.data('type');

            var totalSetup = 0;
            var totalSetupAdded = 0;
            var totalQuantity = 0;
            var usageCount = 0;
            var addedCount = 0;
            var totalCount = 0;

            $.each(itemRows,
                function (index, itemRowElement) {
                    var $itemRow = $(itemRowElement);
                    var $setup = $itemRow.find('input.qty-setup');
                    var $setupAdded = $itemRow.find('input.qty-setup-added');
                    var $qtyUsage = $itemRow.find('input.qty-usage');

                    var itemSetup = $itemRow.find('input.qty-setup').val();
                    var setupQuantity = $setup.data('slider-max');
                    var itemSetupAdded = $setupAdded.val();
                    var itemUsage = $qtyUsage.val();
                    var itemQuantity = $itemRow.data('quantity');
                    var itemAdded = $itemRow.find('.custom-item-added').val();

                    itemSetup = itemSetup === '' ? 0 : parseInt(itemSetup);
                    itemSetupAdded = itemSetupAdded === '' ? 0 : parseInt(itemSetupAdded);
                    itemUsage = itemUsage === '' ? 0 : parseInt(itemUsage);
                    itemQuantity = itemQuantity === '' ? 0 : parseInt(itemQuantity);
                    itemAdded = itemAdded === '' ? 0 : parseInt(itemAdded);

                    var setupItems = (itemSetup + itemSetupAdded);
                    if (itemType == 'SUPPLY') {
                        $itemRow.removeClass('highlight-tray');
                        $itemRow.prop('title', '');

                        if (itemSetup < setupQuantity) {
                            $setupAdded.val('0').hide();
                        } else {
                            $setupAdded.show();
                        }

                        var $usageSlider = $qtyUsage.closest('div.usage-slider');
                        if (setupItems == -1) {
                            $usageSlider.hide();
                            $itemRow.find('select').hide();
                        } else {
                            $qtyUsage = adjustQtyUsage(setupItems, $qtyUsage);
                            $qtyUsage.slider({});
                            
                            $usageSlider.show();

                            if ((itemUsage + itemAdded) != setupItems) {
                                var requestor = $itemRow.find('.item-requestor').val();
                                var usageType = $itemRow.find('.item-usage-type').val();

                                $itemRow.find('select').show();

                                if (requestor == '' || usageType == '') {
                                    $itemRow.addClass('highlight-tray');
                                    $itemRow.prop('title', 'Provide requestor and usage type for item');
                                }
                            } else {
                                $itemRow.find('select').hide();
                            }

                        }
                    }

                    if (itemSetup < 0) itemSetup = 0;
                    if (itemUsage < 0) itemUsage = 0;

                    var itemTotal = itemUsage + itemAdded;

                    validateAudit($itemRow.data('item-id'), $itemRow.data('tray-id'), itemTotal);

                    totalSetup += itemSetup;
                    totalSetupAdded += itemSetupAdded;
                    totalQuantity += itemQuantity;
                    usageCount += itemUsage;
                    addedCount += itemAdded;
                    totalCount += itemTotal;

                    $itemRow.find('.item-count-total').text(itemTotal == 0 ? '' : itemTotal);
                });

            $('.setup-count-grand-total').text(totalSetup);
            $('.setup-added-grand-total').text(totalSetupAdded);
            $('.item-count-grand-total').text(totalQuantity);

            $('.usage-count-usage').text(usageCount);
            $('.usage-count-added').text(addedCount);
            $('.usage-count-total').text(totalCount);

            if (usageCount > 0) {
                // Make sure "tray opened" is active
                var $trayOpenFlag = $activeTab.find('.tray-opened-flag');
                if (!$trayOpenFlag.is(':checked')) {
                    $trayOpenFlag.prop('checked', true);
                    toggleTrayOpen($trayOpenFlag);
                }
            }
        };

        var adjustQtyUsage = function (totalSetup, $qtyUsage){
            var currentSliderTicks = $qtyUsage.data('slider-ticks');
            var maxSize = currentSliderTicks[currentSliderTicks.length - 1];

            if (totalSetup == maxSize)
                return $qtyUsage;

            var sliderLabels = '["N/A"';
            var sliderTicks = '[-1';

            for (var labelIndex = 0; labelIndex <= totalSetup; labelIndex++) {
                sliderLabels += ',"' + labelIndex + '"';
                sliderTicks += ',' + labelIndex;
            }

            sliderTicks += ']';
            sliderLabels += ']';

            var $parent = $($qtyUsage.parent());
            $parent.children().remove();

            var context = {
                SliderID: $qtyUsage.data('slider-id'),
                Value: $qtyUsage.data('value'),
                SliderTicks: sliderTicks,
                SliderLabels: sliderLabels
            };

            $parent.append(compiledUsageSlider(context));
            $qtyUsage = $parent.find('input');

            return $qtyUsage;
        };

        var getActiveTab = function () {
            var $activeCategory = $('#categories-tab div.category-tab.active');

            if ($activeCategory.attr('id') == 'counts-tab') {
                return $('#counts-tab div.tab-pane.active');
            }
            if ($activeCategory.attr('id') == 'supplies-tab') {
                return $('#supplies-tab div.tab-pane.active');
            }

            return $activeCategory;
        };

        var toggleSelectAll = function ($toggleSwitch) {
            var countIndex = $toggleSwitch.data('count-index');
            var $activeTab = getActiveTab();

            $activeTab.find('input[data-count-index="' + countIndex + '"]')
                .prop('checked', toggleSwitch.is(':checked'));
        };

        var applyItemFilter = function ($filterButton) {
            var $panel = $filterButton.closest('.tab-pane');
            var filterText = $panel.find('.filter-text').val();
            applyFilter(filterText, $panel);
        };

        var sortItemTable = function ($sortSelect) {
            var $panel = $sortSelect.closest('.tab-pane');
            var $tbody = $panel.find('table tbody');

            var sortPath = $sortSelect.val();

            $tbody.find('tr').sort(function (a, b) {
                if (sortPath == 'A') {
                    return $('td:first', a).text().localeCompare($('td:first', b).text());
                } else if (sortPath == 'T') {
                    return $(a).data('category').localeCompare($(b).data('category'));
                } else if (sortPath == 'S') {
                    return $(a).data('sequence') - $(b).data('sequence');
                }
            }).appendTo($tbody);
        };

        var clearItemFilter = function ($filterButton) {
            var $panel = $filterButton.closest('.tab-pane');
            $panel.find('.filter-text').val('');

            applyFilter('', $panel);
        };

        var applyFilter = function (filterText, $panel) {
            filterText = filterText.toLowerCase();

            // foreach row in panel
            $.each($panel.find('.item-usage-count'), function () {
                var $itemRow = $(this);
                if (filterText == '') {
                    $itemRow.show();
                    return;
                }

                var itemDesc = $itemRow.find('.item-description').text();
                var showItem = (itemDesc.toLowerCase().indexOf(filterText) !== -1);
                if (showItem)
                    $itemRow.show();
                else
                    $itemRow.hide();
            });
        };

    var setupAudit = function () {
        var $countTabs = $('#counts-tab div.tab-pane');

        for (var index = 0; index < $countTabs.length; index++) {
            var $countTab = $($countTabs[index]);

            var itemRows = $countTab.find('tr.usage-count');

            $.each(itemRows, function (index, itemRowElement) {
                var $itemRow = $(itemRowElement);
                var $qtyUsage = $itemRow.find('input.qty-usage');

                var itemUsage = $qtyUsage.val();
                var itemAdded = $itemRow.find('.custom-item-added').val();

                itemUsage = itemUsage === '' ? 0 : parseInt(itemUsage);
                itemAdded = itemAdded === '' ? 0 : parseInt(itemAdded);

                if (itemUsage < 0) itemUsage = 0;

                var itemTotal = itemUsage + itemAdded;

                validateAudit($itemRow.data('item-id'), $itemRow.data('tray-id'), itemTotal);
            });
        }
    };

        var validateAudit = function (instrumentId, trayId, quantity) {
            if (trayId == null || trayId == '')
                return;

            var $instrument = $(`.instrument-row[data-instrument-id=${instrumentId}][data-source-tray-id=${trayId}]`);
            
            for (var index = 0; index < $instrument.length; index++) {
                var $currInstrument = $($instrument[index]);
                var proposedQty = $currInstrument.find('.config-quantity').val();
                proposedQty = proposedQty == '' ? 0 : parseInt(proposedQty);

                if (quantity > proposedQty) {
                    $currInstrument.addClass('highlight-tray');
                    $currInstrument.prop('title', 'Usage ' + quantity + ' exceeds proposed tray quantity ' + proposedQty);
                } else {
                    $currInstrument.removeClass('highlight-tray');
                    $currInstrument.prop('title', '');
                }
            }
        };

        var modalItems = null;
        var showNewItemSurgeryUseModel = function ($button) {
            var itemType = $button.data('item-type');
            var trayId = $button.closest('.tab-pane').data('tray-id');

            var $modal = $('#new-item-modal');
            $modal.modal('show');
            var $modalBody = $modal.find('.modal-body');
            $modalBody.html('Loading...');

            var tab = {
                TrayID: trayId,
                ItemType: itemType
            };

            var countNeeded = (itemType == 'SUPPLY' ? true : null);

            item.find(itemType,
                trayId,
                countNeeded,
                function (items) {
                    items = _.sortBy(items, 'ItemDescription');

                    modalItems = items;

                    var context = {
                        Tab: tab,
                        Items: items
                    };

                    $modal.find('.modal-body').html(compiledNewItemModalTemplate(context));
                    $modal.find('.select2Theme').select2({ width: '300px' });
                });
        };

        var exportItemCsv = function ($button) {
            var trayId = $button.closest('.tab-pane').data('tray-id');
            var itemType = $button.closest('.tab-pane').data('type');

            item.getTrayExport(surgeryId, trayId, itemType, function (data) {
                //var base64 = contentType + ';base64,' + window.base64Encode(data);
                var contentType = 'application/csv';
                var filename = 'TrayItemExport.csv';
                download(data, filename, contentType);
            });
        };

        var showNewItemSurgeryTrayModel = function (e) {
            $('#new-tray-modal').modal('show');

            if (trays == null) {
                item.find('tray', null, null, function (trayResult) {
                    trays = trayResult;
                    item.find('collection', null, null, function (trayCollectionResult) {
                        collections = trayCollectionResult;
                        trayRationalization.getProposedTrays(function (proposedCallback) {
                            proposedTrays = proposedCallback;
                            updateNewTrayOptions();
                        });
                    });
                });
            } else {
                updateNewTrayOptions();
            }
        };

        var showNewItemSurgeryInstrumentModel = function (e) {
            var $modal = $('#tray-instrument-search-modal');
            $modal.modal('show');

            $modal.find('.instrument-search-tray').val('');
            $modal.find('.new-tray-instrument')
                .val('')
                .select2({
                width: '400px',
                ajax: {
                    delay: 250,
                    url: OpFlow.ApiBaseUrl + '/api/item/instrumentsPaged',
                    headers: {
                        'Authorization': 'Bearer ' + localStorage.access_token,
                        'Content-Type': 'application/json'
                    }
                }
            });
        };

        var loadInstrumentTrayList = function (e) {
            var $modal = $('#tray-instrument-search-modal');
            var $traySearch = $('.instrument-search-tray');
            var instrumentId = $modal.find('.new-tray-instrument').val();

            $traySearch.empty();

            item.getInstrumentTrays(instrumentId, function (data) {
                $.each(data, function (idx, tray) {
                    var trayData = new Option(tray.ItemDescription, tray.ItemID, false, false);
                    $traySearch.append(trayData);
                });
            });
        }

        var addNewTrayInstrumentSearch = function (e) {
            var $modal = $('#tray-instrument-search-modal');
            var instrumentId = $modal.find('.new-tray-instrument').val();
            var trayId = $modal.find('.instrument-search-tray').val();
            var importTray = $modal.find('.instrument-search-target').is(':checked');

            if (instrumentId == '' || trayId == '') {
                alert('Select instrument and tray');
            }

            if (importTray) {
                surgery.addSurgeryMudBox(surgeryId, instrumentId, trayId, function (data) {
                    $modal.modal('hide');
                    reloadCounts();
                });
            } else {
                var items = [{
                    TrayID: null,
                    ItemID: trayId,
                    Quantity: null
                }];

                surgery.addSurgeryItem(surgeryId, items, function () {
                    $modal.modal('hide');
                    reloadCounts();
                });
            }
        }

        var updateNewTrayOptions = function () {
            var options;
            var category = $('select.new-tray-category').val();
            if (category == '') {
                options = _.union(trays, collections);
                options = _.sortBy(options, 'ItemDescription');
            } else if (category == 'tray') {
                options = trays;
            } else if (category == 'collection') {
                options = collections;
            }

            var $newTrayName = $('#new-tray-name');
            var $newTraySelectPnl = $('#new-tray-select-pnl');
            var $newTraySelect = $('select.new-tray-select');
            $newTrayName.addClass('hidden');
            $newTraySelectPnl.removeClass('hidden');
            $newTraySelect.empty();

            $.each(options,
                function (index, traySet) {
                    $newTraySelect.append($('<option></option>').val(traySet.ItemID)
                        .html(traySet.ItemDescription));
                });

            if (category == '' || category == 'proposed') {
                $.each(proposedTrays, function (index, traySet) {
                    $newTraySelect.append($('<option></option>').val('P:' + traySet.TrayProposalID)
                        .html('PROPOSED - ' + traySet.TrayName));
                });
            }

            if (category == 'group') {
                $.each(trayGroups, function (index, trayGroup) {
                    $newTraySelect.append($('<option></option>').val('G:' + trayGroup.TrayGroupID)
                        .html('GROUP - ' + trayGroup.GroupName));
                });
            }

            if (category == 'temporary') {
                $newTrayName.removeClass('hidden');
                $newTraySelectPnl.addClass('hidden');
            }

            $('select.new-tray-select').select2({ width: '300px' });
        };

        var assignCaseProfile = function (e) {
            e.preventDefault();

            var caseProfileId = $('#assign-profile-select').val();
            if (caseProfileId == '') {
                alert('Please select profile');
                return;
            }

            var valid = true;
            var $profile = $('.case-profile-answer');
            var profileType = $profile.data('type');

            var questions = new Array();

            $.each($profile.find('.assign-question'), function (idx2, dom2) {
                var $question = $(dom2);
                var question = {
                    QuestionID: $question.data('question'),
                    AnswerID: $question.find('.question-answer').val()
                };

                if (profileType == 'S' && question.AnswerID == '') {
                    valid = false;
                }
                questions.push(question);
            });

            if (!valid) {
                alert('Please provide answers for all scheduling questions');
                return false;
            }

            $('#tray-scheduling-modal').modal('hide');
            $('#please-wait-modal').modal('show');

            trayRationalization.assignCaseProfile(surgeryId, caseProfileId, questions, function (data) {
                window.location.reload();
            });
        };

        var toggleTrayOpen = function ($checkbox) {
            var trayStatus = $checkbox.is(':checked');
            var trayId = $checkbox.closest('.tray-data').data('tray-id');

            if (trayId == null)
                return;

            surgery.toggleTrayOpen(surgeryId, trayId, trayStatus, function (data) {
                //no action needed
            });
        };

        var addNewItemSurgeryUse = function ($button) {
            var items = new Array();

            $.each($('.search-item-pnl .extra-item'), function () {
                var $searchItem = $(this);

                var quantity = $searchItem.find('.new-item-quantity').val();
                var itemId = $searchItem.find('.new-item-select').val();

                var itemType = $button.data('item-type');
                var trayId = $button.data('tray-id');
                if (trayId == '')
                    trayId = null;

                if (quantity == '') {
                    alert('Please enter quantity');
                    return;
                }

                if (itemType == 'COLLECTION') {
                    // parse tray & item out from select val
                    var tokens = itemId.split('|');
                    itemId = tokens[0];
                    trayId = tokens[1];
                }

                items.push({
                    TrayID: trayId,
                    ItemID: itemId,
                    Quantity: quantity
                });
            });

            surgery.addSurgeryItem(surgeryId,
                items,
                function () {
                    $('#new-item-modal').modal('hide');
                    $('.new-item-quantity').val('0');

                    reloadCounts();
                });
        };

        var extraNewItemSurgeryUse = function ($button) {
            var context = {
                Items: modalItems
            };

            var $pnl = $('#new-item-modal').find('.search-item-pnl');

            $pnl.append(compiledNewSearchItemTemplate(context));

            $pnl.constructor('.select2Theme').select2({ width: '300px' });
        };

        var deleteNewItemSurgeryUse = function ($button) {
            var $row = $button.closest('.extra-item');

            $row.remove();
        };

        var updateAnswerQuestions = function ($question, answers) {
            var metricId = $question.data('id');
            var $child = $('#surgery-metric-pnl').find('.child-panel[data-id="' + metricId + '"]');

            $child.empty();

            if (answers == null || answers == '') return;

            if (!Array.isArray(answers))
                answers = [answers];

            $.each(answers, function (idx, answerId) {
                var $answer = $('.child-metrics .surgery-metric[data-parent-id="' + answerId + '"]').clone();
                $answer.appendTo($child);
            });

            var $selects = $child.find('select');
            $.each($selects, function (idx, select) {
                var $select = $(select);
                if ($select.hasClass('select2child')) {
                    $select.select2({ width: '300px' });
                } else {
                    $select.val($select.data('original-value'));
                }
            });            
        }

        var updateSurgeryItemUseCounts = function () {
            var surgeryType = $('#surgery-count-type').val();
            if (surgeryType == '') {
                alert('Please provide surgery count type');
                return;
            }

            var updatedItemCounts = new Array();
            var updatedProposedCounts = new Array();
            var updatedInstrumentCounts = new Array();
            var updatedAnswers = new Array();
            var surgeryCpts = new Array();

            var proceed = true;

            var $countTabs = $('#tray-tab-content div.tab-pane');
            $countTabs = $.merge($countTabs, $('#supply-count-tab'));
            $countTabs = $.merge($countTabs, $('#room-count-tab'));
            $countTabs = $.merge($countTabs, $('#suture-count-tab'));
            $countTabs = $.merge($countTabs, $('#instruments'));

            $.each($countTabs, function (typeIndex, itemTypeElement) {
                var $currentType = $(itemTypeElement);
                var itemType = $currentType.data('type');
                var trayId = $currentType.data('tray-id');
                var offsiteTray = $currentType.find('.tray-offsite-flag').is(':checked');
                var missingTray = $currentType.find('.tray-missing-flag').is(':checked');

                $.each($currentType.find('tr.item-usage-count'),
                    function (index, itemCountRowElement) {
                        var $itemCountRow = $(itemCountRowElement);

                        if (itemType == 'collection') {
                            trayId = $itemCountRow.data('tray-id');
                        }

                        var itemCount = {
                            ItemID: $itemCountRow.data('item-id'),
                            TrayID: trayId,
                            OffsiteTray: offsiteTray,
                            MissingTray: missingTray,
                            UsageType: $itemCountRow.find('.item-usage-type').val(),
                            RoleID: $itemCountRow.find('.item-requestor').val(),
                            Setup: $itemCountRow.find('input.qty-setup').val(),
                            SetupAdded: $itemCountRow.find('input.qty-setup-added').val(),
                            Usage: $itemCountRow.find('input.qty-usage').val(),
                            Notes: $itemCountRow.find('textarea.qty-notes').val()
                        };

                        var customUsage = $itemCountRow.find('input.custom-item-added').val();
                        if (customUsage != '') {
                            itemCount.Usage = parseInt(itemCount.Usage) + parseInt(customUsage);
                        }

                        if (itemType == 'ROOM') {
                            itemCount.Setup = '-1';
                            itemCount.SetupAdded = null;
                        }
                        if (itemType == 'SUPPLY' && itemCount.Setup != '-1') {
                            var setupItems = parseInt(itemCount.Setup) + parseInt(itemCount.SetupAdded);

                            if (itemCount.Usage != setupItems) {
                                if (itemCount.RoleID == '' || itemCount.UsageType == '') {
                                    alert('Supply & usage don\'t match - Please provide requestor & reason for used supplies not open at setup');
                                    proceed = false;
                                    return false;
                                }
                            }
                        }

                        if (itemType == 'tray' || itemType == 'collection')
                            updatedInstrumentCounts.push(itemCount);
                        else if (itemType == 'proposed')
                            updatedProposedCounts.push(itemCount);
                        else
                            updatedItemCounts.push(itemCount);
                    });

                // check if we are safe to save
                if (!proceed)
                    return false;

                $.each($currentType.find('div.tray-question'),
                    function (index, trayQuestionElement) {
                        var $trayQuestion = $(trayQuestionElement);

                        var trayQuestion = {
                            QuestionID: $trayQuestion.data('question-id'),
                            Answer: $trayQuestion.find('input').val()
                        };

                        updatedAnswers.push(trayQuestion);
                    });
            });

            // check if we are safe to save
            if (!proceed)
                return false;

            var updatedSutures = parseSutureCounts();

            if (updatedSutures == null)
                return false;

            var metricAnswers = parseMetricAnswers();

            $('#select-counts-modal').modal('hide');
            $('#please-wait-modal').modal('show');
            surgery.updateItemUsedQuantity(surgeryId, updatedItemCounts, updatedInstrumentCounts, updatedProposedCounts, updatedSutures, deletedSutures,
                updatedAnswers, surgeryCpts, surgery.CountComments, surgeryType, metricAnswers, function (data) {
                window.location.reload();
            });
        };

        var parseSutureCounts = function () {
            var result = new Array();
            var proceed = true;

            $.each($('#suture-body tr.suture-usage-count'), function (index, itemCountRowElement) {
                var $itemCountRow = $(itemCountRowElement);

                var suture = {
                    SutureID: $itemCountRow.data('id'),
                    ItemID: $itemCountRow.find('.description').val(),
                    Manufacturer: $itemCountRow.find('.manufacturer').val(),
                    Size: $itemCountRow.find('.size').val(),
                    PackSize: $itemCountRow.find('.pack-size').val(),
                    SetupAdded: $itemCountRow.find('.qty-setup-added').val(),
                    Usage: $itemCountRow.find('.qty-usage').val(),
                    Notes: $itemCountRow.find('textarea.qty-notes').val()
                };

                if (suture.ItemID == '' && (suture.Manufacturer == '' ||
                        suture.Size == '' ||
                        suture.PackSize == '')) {
                    alert('Provide item name or relevant data for all sutures');
                    proceed = false;
                    return false;
                }
                if (suture.SetupAdded == '' && suture.Usage == '') {
                    alert('Provide quantity used for all sutures');
                    proceed = false;
                    return false;
                }
                result.push(suture);
            });

            if (!proceed) return null;
            return result;
        };

        var parseMetricAnswers = function () {
            var result = new Array();

            $.each($('#surgery-metric-pnl .surgery-metrics .surgery-metric'), function (idx, dom) {
                var $dom = $(dom);
                var answer = $dom.find('.question-answer').val();
                var answerText = (answer == null ? '' : answer.toString());

                result.push({
                    ProcedureProfileMetricID: $dom.data('id'),
                    AnswerText: answerText
                });
            });

            return result;
        };

        var removeSurgeryTray = function (e) {
            var proceed = confirm('Remove this custom tray from the surgery?');
            if (!proceed) return;

            var trayId = $(this).closest('.tray-data').data('tray-id');

            surgery.removeSurgeryTray(surgeryId, trayId, function (data) {
                reloadCounts();
            });
        };

        var addSurgerySuture = function (e) {
            e.preventDefault();
            var $newSuture = $('#suture-usage-template tr').clone();
            $newSuture.find('.description').addClass('select2').select2({ width: '100%' }).on('select2:select', sutureChanged);

            $newSuture.appendTo('#suture-body');
        };

        var deleteSurgerySuture = function (e) {
            e.preventDefault();

            var $row = $(this).closest('tr');
            var sutureId = $row.data('id');
            if (sutureId != '') {
                deletedSutures.push(sutureId);
            }

            $row.remove();
            calculateTotals();
        };

        var sutureChanged = function (e) {
            var $select = $(this);
            var $customItems = $select.closest('tr').find('.custom-item');

            if ($select.val() == '') {
                $customItems.prop('disabled', false);
            } else {
                $customItems.prop('disabled', true);
            }
        };

        var saveTrayProposal = function () {
            var $traySummary = $(this).closest('.tray-audit-summary');
            var proposedTrayId = $traySummary.data('tray-id');
            var specialtyId = $traySummary.data('specialty-id');
            var $trayInstruments = $traySummary.find('.tray-configuration-instruments .instrument-row');
            var instruments = new Array();
            var proceed = true;

            if (specialtyId == '') {
                alert('No specialty assigned to proposed tray - Please provide specialty');
                return;
            }

            $.each($trayInstruments, function (idx, row) {
                var $row = $(row);
                var instrumentId = $row.data('instrument-id');
                var quantity = $row.find('.config-quantity').val();
                var reason = $row.find('.config-reason').val();
                var comments = $row.find('.config-comments').val();
                var categoryId = $row.find('.config-category').val();
                var eponymId = $row.find('.config-eponym').val();
                var typeId = $row.find('.config-type').val();
                var description = $row.find('.config-description').val();
                var size = $row.find('.config-size').val();
                var sequence = $row.find('.config-sequence').val();

                if (_.find(instruments, { 'Sequence': sequence }) != null) {
                    alert('Error - Sequence: ' + sequence + ' found multiple times.');
                    proceed = false;
                    return false;
                }

                instruments.push({
                    InstrumentID: instrumentId,
                    Quantity: quantity,
                    Reason: reason,
                    Comments: comments,
                    CategoryID: categoryId,
                    EponymID: eponymId,
                    TypeID: typeId,
                    Description: description,
                    Size: size,
                    Sequence: sequence
                });
            });

            if (!proceed)
                return;

            trayRationalization.updateProposedTrayItems(proposedTrayId, instruments, function (data) {
                alert('Saved');
            });
        };
        var exportTrayProposal = function () {
            var type = $(this).data('type');
            var $traySummary = $(this).closest('.tray-audit-summary');
            var proposedTrayId = $traySummary.data('tray-id');
            var proposedName = $traySummary.data('tray-name');
            trayRationalization.getProposedTrayExport([proposedTrayId], type, function (data) {
                var filename = (type == 'surgical' ? proposedName + ' Proposed Tray Configuration - SURGICAL TECH.csv'
                    : proposedName + ' Proposed Tray Configuration - SPECIALIST.csv');
                var contentType = 'data: application/csv';
                download(data, filename, contentType);
            });
        };
        var completeTrayAudit = function () {
            var $traySummary = $(this).closest('.tray-audit-summary');
            var proposedTrayId = $traySummary.data('tray-id');
            var scrubTechUserId = $traySummary.find('.scrub-tech-user').val();

            if (scrubTechUserId == null || scrubTechUserId == '') {
                alert('Please select auditing scrub technician');
                return;
            }

            trayRationalization.updateCaseAudit(proposedTrayId, surgeryId, scrubTechUserId, 'A', function (data) {
                $traySummary.find('.scrub-tech-user').prop('disabled', 'disabled');
                $traySummary.find('.audit-comments').prop('disabled', 'disabled');
                $traySummary.find('.audit-complete-btn').prop('disabled', 'disabled').text('Audit Complete');
            });
        };
        var removeItemCountNeeded = function (e) {
            var proceed = confirm('Remove this item for all counts?');

            if (!proceed)
                return;

            var $item = $(this).closest('tr');
            var itemId = $item.data('item-id');

            itemRationalization.setCountNeeded(itemId, false, function (data) {
                $item.remove();
            });
        };
        var scheduleCaseProfile = function (e) {
            $('#case-profile-modal').modal('show');
            
            trayRationalization.getCaseProfiles(function (data) {
                caseProfiles = data;

                var context = {
                    Schedule: {
                        SurgeryID: surgeryId
                    },
                    CaseProfiles: data
                };

                $('#case-profiles-pnl').html(compiledTraySchedulingAssignProfile(context));
            });
        };
        var surgeryCardEdit = function (e) {
            e.preventDefault();
            var $modal = $('#surgeon-card-modal');
            var $card = $modal.find('#surgeon-card');
            
            var surgeonId = $(this).data('id');
            $('#please-wait-modal').modal('show');

            $card.empty();
            cards.search(null, surgeonId, null, null, null, function (data) {
                $.each(data, function (index, card) {
                    $card.append($('<option></option>').val(card.CardID)
                        .html(card.CardDescription));
                });

                $('#please-wait-modal').modal('hide');
                $modal.modal('show');
            });
    };
        var trayAuditSelect = function (e) {
            e.preventDefault();

            $('#counts-audit-modal').modal('show');
        };
        var saveSurgeryCard = function (e) {
            e.preventDefault();

            var $modal = $('#surgeon-card-modal');
            var cardId = $modal.find('#surgeon-card').val();

            surgery.assignCard(surgeryId, cardId, function (data) {
                $modal.modal('hide');
                reloadCounts();
            });
    };

    var updateSupplementalSpecialty = function (e) {
        var $suppSpecialty = $(e.target);
        loadSuppSurgeons($suppSpecialty.val());
    }

    var loadSuppSurgeons = function (specialtyId) {
        var $supSurgeons = $('#supplemental-surgeon');
        $supSurgeons.empty();
        $.each(surgeons, function (idx, surgeon) {
            if (surgeon.SpecialtyID != specialtyId) return;

            $supSurgeons.append($('<option></option>').val(surgeon.UserID)
                .html(surgeon.LastName + ', ' + surgeon.FirstName));
        });
    }

    var updateSupplementalSurgeon = function (e) {
        showSupplementalCardModal(e);
    }

    var showSupplementalCardModal = function (e) {
        e.preventDefault();
        var $modal = $('#supplemental-card-modal');
        var $card = $modal.find('#supplemental-card');

        var $suppSurgeon = $('#supplemental-surgeon');
        var surgeonId = $suppSurgeon.val();

        $card.empty();
        if (surgeonId == undefined || surgeonId == '') {
            $modal.modal('show');
            return;
        };

        $('#please-wait-modal').modal('show');
        cards.search(null, surgeonId, null, null, null, function (data) {
            $.each(data, function (index, card) {
                $card.append($('<option></option>').val(card.CardID)
                    .html(card.CardDescription));
            });

            $('#please-wait-modal').modal('hide');
            $modal.modal('show');
        });
    }

    var addSupplementalCard = function (e) {
        e.preventDefault();

        var $modal = $('#supplemental-card-modal');
        var cardId = $modal.find('#supplemental-card').val();

        if (cardId == undefined || cardId == '') {
            alert('No card selected');
            return;
        }

        surgery.addSupplementalCard(surgeryId, cardId, function (data) {
            $modal.modal('hide');
            reloadCounts();
        });
    };
    var removeSupplementalCard = function (e) {
        e.preventDefault();

        var proceed = confirm('Remove this supplemental procedure?');

        if (!proceed)
            return;


        var $item = $(this).closest('tr');
        var cardId = $item.data('card');

        surgery.deleteSupplementalCard(surgeryId, cardId, function (data) {
            reloadCounts();
        });
    };
        var saveProfileQuestions = function (e) {
            var questions = new Array();
            $.each($('.case-profile-answer').find('.tray-question'), function (idx, dom) {
                var $question = $(dom);
                var question = {
                    QuestionID: $question.data('question'),
                    AnswerID: $question.find('.question-answer').val()
                };

                questions.push(question);
            });

            surgery.updateCaseProfile(surgeryId, questions, function (data) {
                alert('Saved');
            });
        };
        var createNewItemSurgeryUse = function ($button) {
            var $modal = $('#new-item-modal');
            var trayId = $modal.find('.vendor-tray-name').val();

            var items = new Array();

            $.each($('.create-item-pnl .extra-item'), function () {
                var $extraItem = $(this);

                var instrumentName = $modal.find('.vendor-item-description').val();
                var instrumentNbr = $modal.find('.vendor-item-nbr').val();
                var quantity = $modal.find('.vendor-quantity').val();

                if (instrumentName == '') {
                    alert('Please provide instrument name');
                    return;
                }

                if (quantity == '') {
                    alert('Please provide tray instrument quantity');
                    return;
                }

                items.push({
                    InstrumentName: instrumentName,
                    InstrumentNbr: instrumentNbr,
                    Quantity: quantity
                });
            });

            item.createTrayInstrument(trayId, items, function (data) {
                $modal.modal('hide');

                reloadCounts();
            });
        };

        var extraCreateNewItemSurgeryUse = function ($button) {
            var $pnl = $('#new-item-modal').find('.create-item-pnl');
            $pnl.append(compiledNewCreateItemTemplate({}));

        };

        var deleteCreateNewItemSurgeryUse = function ($button) {
            var $row = $button.closest('.extra-item');

            $row.remove();
        };

        var addNewTraySurgeryUse = function ($button) {
            var trayType = $('.new-tray-category').val();
            var itemId = $('.new-tray-select').val();

            if (trayType == 'temporary') {
                var trayName = $('#new-tray-name').val();

                surgery.addTemporaryTray(surgeryId, trayName, function () {
                    $('#new-tray-modal').modal('hide');

                    reloadCounts();
                });
                return;
            }

            if (itemId.indexOf('P:') >= 0) {
                var trayProposalId = itemId.replace('P:', '');
                surgery.addProposedTray(surgeryId, trayProposalId, function () {
                    $('#new-tray-modal').modal('hide');

                    reloadCounts();
                });
            } else if (itemId.indexOf('G:') >= 0) {
                var trayGroupId = itemId.replace('G:', '');
                surgery.addProposedTrayGroup(surgeryId, trayGroupId, function () {
                    $('#new-tray-modal').modal('hide');

                    reloadCounts();
                });
            } else {
                var items = [{
                    TrayID: null,
                    ItemID: itemId,
                    Quantity: null
                }];

                surgery.addSurgeryItem(surgeryId,
                    items,
                    function () {
                        $('#new-tray-modal').modal('hide');

                        reloadCounts();
                    });
            }
        };

        var saveTrayFeedback = function ($tray) {
            var trayId = $tray.data('tray');
            var feedback = $tray.find('.feedback').val();

            surgery.updateTrayFeedback(surgeryId, trayId, feedback, function (data) {
                $('#consolidation').html(compiledConsolidationTemplate(data));
            });
        };

        /*
         * Setup tray and other item count tabs
         * */
        var setupItemCountTabs = function () {
            surgery.getCardItemCounts(surgeryId,
                function (data) {
                    surgery.map(data.Surgery);

                    flowSteps = data.FlowSteps;
                    //surgeonPreferencesPartial.init(surgery.CardID);

                    // reset sliders
                    slidersObjects = {};

                    $('#consolidation').html(compiledConsolidationTemplate(data));
                    $('#surgeon-name').html(data.Surgery.SurgeonLastName + ', ' + data.Surgery.SurgeonFirstName);
                    $('#card-name').html(data.Surgery.CardDescription);
                    $('#card-btn').data('id', data.Surgery.UserID);
                    initializeFlowSteps();

                    setupTab($('#supplies'), { ItemType: 'SUPPLY', Items: data.Supplies, HideTrayOpened: true });
                    setupTab($('#room-items'), { ItemType: 'ROOM', Items: data.Room, HideTrayOpened: true });
                    
                    $('#sutures').html(compiledSutureCountsTemplate(data));

                    $('#supplemental-procedure').html(compiledSupplementalProcedureTemplate(data));

                    setupTab($('#instruments'), { ItemType: 'INSTRUMENT', Items: data.Instruments, HideTrayOpened: true });

                    $.each(data.Collections, function (trayIndex, collection) {
                        // create the tab

                        $(tabElement(collection.ItemID + 'metric', collection.ItemDescription + ' Metrics', 'collection-tab')).prependTo('#tray-tab-list');
                        $(tabElement(collection.ItemID, collection.ItemDescription, 'collection-tab')).prependTo('#tray-tab-list');

                        // create the tab content
                        $(tabContent(collection.ItemID + 'metric', 'collection')).prependTo('#tray-tab-content');
                        $(tabContent(collection.ItemID, 'collection')).prependTo('#tray-tab-content');

                        $('#tab' + collection.ItemID + 'metric').html(compiledTrayQuestionsTemplate(collection));

                        setupTab($('#tray-tab-content .tab-pane[data-tray-id="' + collection.ItemID + '"]'),
                            { ItemType: 'COLLECTION', Items: collection.CollectionItems, TrayOpened: (collection.CollectionItems.length > 0) });
                    });

                    $.each(data.ProposedTrays, function (trayIndex, tray) {
                        // create the tab
                        $(tabElement(tray.TrayID, tray.TrayItems[0].TrayName, 'proposed-tab')).prependTo('#tray-tab-list');

                        // create the tab content
                        $(tabContent(tray.TrayID, 'tray')).prependTo('#tray-tab-content');

                        setupTab($('#tray-tab-content .tab-pane[data-tray-id="' + tray.TrayID + '"]'),
                            {
                                ItemType: 'PROPOSED', Items: tray.TrayItems, TrayOpened: tray.TrayOpened,
                                OffsiteTray: tray.OffsiteTray, MissingTray: tray.MissingTray, SetupAdded: tray.SetupAdded
                            });
                    });

                    $.each(data.Trays, function (trayIndex, tray) {
                        // create the tab
                        $(tabElement(tray.TrayID, tray.TrayItems[0].TrayName, 'tray-tab')).prependTo('#tray-tab-list');

                        // create the tab content
                        $(tabContent(tray.TrayID, 'tray')).prependTo('#tray-tab-content');

                        setupTab($('#tray-tab-content .tab-pane[data-tray-id="' + tray.TrayID + '"]'),
                            {
                                ItemType: 'INSTRUMENT', Items: tray.TrayItems, TrayOpened: tray.TrayOpened,
                                OffsiteTray: tray.OffsiteTray, MissingTray: tray.MissingTray, SetupAdded: tray.SetupAdded
                            });
                    });

                    $.each(data.CptCodes, function (cptIndex, cptCode) {
                        $('#cpt-code-' + (cptIndex + 1)).val(cptCode.CptCode);
                    });

                    $('#count-comments').val(surgery.CountComments);
                    $('#surgery-count-type').val(surgery.SurgeryCountType);

                    // make appropriate tab active
                    if (activeCountTab == null)
                        $('#tray-tab-list a:first').tab('show');
                    else {
                        $('.tray-data a[href="' + activeCountTab + '"]').tab('show');
                    }

                    $('#categories-tab-bar').on('shown.bs.tab', function (e) {
                        // https://github.com/seiyria/bootstrap-slider/issues/396 - seiyria ticks not rendering in modal properly
                        initSliders();
                    });

                    $('#counts-tab').on('shown.bs.tab', function (e) {
                        // https://github.com/seiyria/bootstrap-slider/issues/396 - seiyria ticks not rendering in modal properly
                        initSliders();
                        activeCountTab = e.target.hash;
                    });

                    $('#supplies-tab').on('shown.bs.tab', function (e) {
                        // https://github.com/seiyria/bootstrap-slider/issues/396 - seiyria ticks not rendering in modal properly
                        initSliders();
                        activeCountTab = e.target.hash;
                    });

                    $.each($('select.initializable'),
                        function (index, select) {
                            var $select = $(select);
                            $select.val($select.data('original-value'));
                        });

                    $('#sutures .select2').select2({ width: '100%' }).on('select2:select', sutureChanged);
                    initSliders();
                    setupAudit();
                });
        };

        var nextFlowStep = function () {
            var curTime = moment().format('YYYY-MM-DDTHH:mm:ss');

            if (surgery.StepID == null) {
                surgery.ActualStartDateTime = curTime;

                communicatorPartial.advanceSurgery(surgeryId,
                    curTime,
                    true,
                    function (data) {
                        // No action - catch it from web socket
                    });
                return;
            }

            communicatorPartial.advanceSurgery(surgeryId,
                curTime,
                false,
                function (data) {
                    // No action - catch it from web socket
                });
        };

        /*
         * Toggle status of surgery delay
         */
        var toggleDelay = function () {
            if (surgery.DelayStartDateTime == null) {
                // start surgery delay
                var startTime = moment().format('YYYY-MM-DDTHH:mm:ss');
                surgery.DelayStartDateTime = startTime;

                communicatorPartial.toggleDelay(surgeryId,
                    startTime,
                    null,
                    null,
                    null,
                    function (data) {
                        // delay started
                        updateStepTimings();
                    });
            } else {
                // prompt user to end surgery delay
                $('#delay-resume-modal').modal('show');

                surgery.getSurgeryDelayReasons(function (reasons) {
                    var $delayReasonSelect = $('select.delay-reason-select');
                    $delayReasonSelect.empty();

                    $.each(reasons,
                        function (index, reason) {
                            $delayReasonSelect.append($('<option></option>').val(reason.ReasonID)
                                .html(reason.ReasonDescription));
                        });
                });
            }
        };

        /*
         * Resume surgery from surgery delay given delay reason
         */
        var resumeDelay = function () {
            var delayReason = $('.delay-reason-select').val();
            surgery.DelayStartDateTime = null;

            var endTime = moment().format('YYYY-MM-DDTHH:mm:ss');

            communicatorPartial.toggleDelay(surgeryId,
                null,
                endTime,
                delayReason,
                null,
                function (data) {
                    $('#delay-resume-modal').modal('hide');
                    updateStepTimings();
                });
        };

        var updateStepTimings = function () {
            var delayCountdownIcon = $('#delay-countdown-icon');

            if (surgery.DelayStartDateTime == null) {
                delayCountdownIcon.removeClass('icon-control-play')
                    .addClass('icon-control-pause');

            } else {
                delayCountdownIcon.removeClass('icon-control-pause')
                    .addClass('icon-control-play');
            }
        };

        var showCustomDelayModal = function () {
            $('.custom-delay-reason-pnl').removeClass('hidden');
            $('.choose-delay-reason-pnl').addClass('hidden');
        };

        var hideCustomDelayModal = function () {
            $('.custom-delay-reason-pnl').addClass('hidden');
            $('.choose-delay-reason-pnl').removeClass('hidden');
        };

        var showFlowStepEdit = function () {
            var stepId = $(this).data('step-id');

            flows.getSurgeryTimings(surgery.FlowID, surgeryId, function (data) {
                var step = _.find(data, function (o) { return o.StepID == stepId; });
                if (step == null) return;

                if (step.StartTime == null || step.EndTime == null) {
                    alert('Cannot edit step that has not finished');
                    return;
                }

                $('#step-edit-modal').modal('show');

                var startTime = moment(step.StartTime, 'HH:mm:ss');
                var endTime = moment(step.EndTime, 'HH:mm:ss');

                $('#lbl-step-start-time').html(startTime.format('HH:mm'));
                $('#txt-step-end-time').val(endTime.format('HH:mm'));

                $('#step-edit-btn').data('step-id', stepId);
                $('#step-edit-btn').data('start', startTime.format('HH:mm'));
            });
        };

        var updateFlowStepEnd = function () {
            var stepId = $(this).data('step-id');
            var strStartTime = $(this).data('start');
            var strEndTime = $('#txt-step-end-time').val();

            var startTime = moment(strStartTime, 'HH:mm');
            var endTime = moment(strEndTime, 'HH:mm');

            if (endTime < startTime) {
                alert('Error: End time is before start');
                return;
            }

            surgery.updateFlowStepEnd(surgeryId, stepId, endTime, function (data) {
                $('#step-edit-modal').modal('hide');
            });
        }

        var surgeryChanged = function (propertyName, surgeryId) {
            if (propertyName == 'FLOW') {
                initializeFlowSteps();
            }
        };

        // can be called via websockets
        var initializeFlowSteps = function () {
            flows.getSurgeryTimings(surgery.FlowID, surgeryId, function (data) {
                flowSteps = data;
                var finished = false;

                var sortedSteps = _.orderBy(flowSteps, ['StepSequence']);
                var curStep = null;
                var nextStep = null;

                $.each(sortedSteps,
                    function (index, flowStep) {
                        flowStep.ButtonCss = stepStatusClass(flowStep.StepStatus);

                        if (flowStep.StepStatus == 'C') {
                            finished = true;
                        }
                        if (flowStep.StepStatus == 'O') {
                            finished = false;
                            surgery.StepID = flowStep.StepID;
                            surgery.CurrentStep = flowStep.StepName;
                            curStep = flowStep;
                            var remainingSteps = _.filter(sortedSteps, function (o) { return o.StepSequence >= curStep.StepSequence; });
                            nextStep = _.find(sortedSteps, function (o) { return o.StepSequence > curStep.StepSequence; });

                            remainingTime = _.sumBy(remainingSteps, 'StepDuration');
                        }
                    });

                if (finished) {
                    surgery.SurgeryStatus = 'C';
                }

                var context = {
                    Header: surgery,
                    FlowSteps: flowSteps
                };

                $('#content-flow-steps').html(compiledFlowStepTemplate(context));

                if (surgery.ActualStartDateTime) {
                    var startTime = moment(surgery.ActualStartTime);
                    $('#surgery-start').html(startTime.format('HH:mm'));
                } else {
                    var startTime = moment(surgery.StartTime);
                    $('#surgery-start').html(startTime.format('HH:mm') + ' (Est)');
                }

                $('#current-step').html(surgery.CurrentStep);
                $('#surgery-duration').html(surgery.TotalMinutes);

                if (curStep != null)
                    $('#current-step').html(surgery.CurrentStep + ' (' + curStep.StepDuration + ' mins)');

                loadStepToDashboard(nextStep);
            });
        };

        var stepStatusClass = function (statusName) {
            switch (statusName) {
                case 'O':
                    return 'btn-success';
                case 'U':
                    return 'btn-danger';
                default:
                    return 'btn-default';
            }
        };

        var loadStepToDashboard = function (nextStep) {
            if (surgery.SurgeryStatus == 'C') {
                $('#next-flow-step-link').text('CLOSED')
                    .attr('disabled', 'disabled')
                    .attr('title', 'Surgery is closed');
            } else if (surgery.StepID == null) {
                $('#next-flow-step-link').text('START')
                    .attr('title', 'Begin setup for procedure');
            } else if (surgery.StepID == _.last(flowSteps).StepID) {
                $('#next-flow-step-link').text('FINISH')
                    .attr('title', 'Conclusion of surgery');
            } else {
                var nextStepName = 'TEXT';
                if (nextStep != null)
                    nextStepName = nextStep.StepName;
                $('#next-flow-step-link').text(nextStepName)
                    .attr('title', 'Progress to next step');
            }
            
            var showStep = surgery.StepID;

            loadStepDetails(showStep);
            updateStepTimings();
        };

        var showCustomDelayModal = function () {
            $('.custom-delay-reason-pnl').removeClass('hidden');
            $('.choose-delay-reason-pnl').addClass('hidden');
        };

        var loadStepDetails = function (stepId) {
            $('#flowStepButtons .btn').removeClass('btn-info');

            if (stepId != null) {
                var $button = $('#flowStepButtons [data-step-id="' + stepId + '"]');
                if (!$button.hasClass('btn-success'))
                    $button.addClass('btn-info');
            }
        };

        var tabElement = function (id, title, customClass) {
            return '<li class="tray-data"><a href="#tab' +
                id +
                '" class="' +
                customClass +
                '" data-toggle="tab">' +
                title +
                '</a></li>';
        };

        var tabContent = function (id, itemType) {
            return '<div class="tab-pane tray-data" id="tab' +
                id +
                '" data-type="' +
                itemType +
                '" data-tray-id="' +
                id +
                '"></div>';
        };

        /*
         * Traverse tabs recursively, populate item table with data
         * */
        var setupTab = function ($currentTab, context) {
            context.Roles = window.APP_ROLES_NAMES;

            context.UsageCount = 0;
            context.AddedCount = 0;
            $.each(context.Items,
                function (index, item) {
                    var sliderLabels = '["N/A"';
                    var sliderTicks = '[-1';

                    for (var labelIndex = 0; labelIndex <= item.Quantity; labelIndex++) {
                        sliderLabels += ',"' + labelIndex + '"';
                        sliderTicks += ',' + labelIndex;
                    }

                    item.SliderTicks = sliderTicks + ']';
                    item.SliderLabels = sliderLabels + ']';

                    for (var setupIndex = item.Quantity + 1; setupIndex <= item.Quantity + item.SetupAdded; setupIndex++) {
                        sliderLabels += ',"' + setupIndex + '"';
                        sliderTicks += ',' + setupIndex;
                    }

                    item.SliderUsageTicks = sliderTicks + ']';
                    item.SliderUsageLabels = sliderLabels + ']';

                    context.UsageCount += item.Usage;
                }
            );

            $currentTab.html(itemCountsTemplate(context));

            if (context.TrayOpened) 
                $currentTab.find('.tray-opened-flag').prop('checked', true);
            if (context.OffsiteTray)
                $currentTab.find('.tray-offsite-flag').prop('checked', true);
            if (context.MissingTray)
                $currentTab.find('.tray-missing-flag').prop('checked', true);
        };

    // Public API
    return {
        init: init,

        updateSurgeryItemUseCounts: updateSurgeryItemUseCounts
    };
});